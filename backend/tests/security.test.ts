import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { dbConnect, dbDisconnect, getMongoConnection } from "../src/db/index.js";
import { resetAuthInstance } from "../src/lib/auth.js";
import { Task } from "../src/models/task.model.js";

const app = createApp();
const runId = `sec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const attacker = {
  name: "Attacker User",
  email: `attacker_${runId}@example.com`,
  password: "StrongPassword123!",
};

const victim = {
  name: "Victim User",
  email: `victim_${runId}@example.com`,
  password: "StrongPassword123!",
};

let attackerToken = "";
let victimToken = "";
let victimId = "";
let victimTaskId = "";

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  await dbConnect();
  resetAuthInstance();

  const resVictim = await request(app).post("/api/auth/register").send(victim);
  victimToken = resVictim.body.token;
  victimId = resVictim.body.user.id;

  const resAttacker = await request(app).post("/api/auth/register").send(attacker);
  attackerToken = resAttacker.body.token;

  const resTask = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${victimToken}`)
    .send({
      title: "Victim Private Task",
      description: "Contains sensitive info (100%)",
      priority: "High",
    });
  victimTaskId = resTask.body.task._id;
});

afterAll(async () => {
  try {
    const { db } = getMongoConnection();
    await Task.deleteMany({ userId: victimId });
    await db
      .collection("user")
      .deleteMany({ email: { $in: [attacker.email, victim.email] } });
  } finally {
    await dbDisconnect();
  }
});

describe("Backend Security Suite", () => {
  it("sets Helmet security headers on responses", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBeDefined();
  });

  it("hashes user passwords in MongoDB and never stores plaintext", async () => {
    const { db } = getMongoConnection();
    const userDoc = await db.collection("user").findOne({ email: victim.email });
    expect(userDoc).toBeTruthy();

    const accountDoc = await db.collection("account").findOne({ userId: userDoc?._id });
    expect(accountDoc).toBeTruthy();
    expect(accountDoc?.password).toBeDefined();
    expect(accountDoc?.password).not.toBe(victim.password);
    expect(String(accountDoc?.password).length).toBeGreaterThan(20);
  });

  it("rejects missing, malformed, and tampered JWTs with 401", async () => {
    const noHeader = await request(app).get("/api/tasks");
    expect(noHeader.status).toBe(401);

    const badPrefix = await request(app)
      .get("/api/tasks")
      .set("Authorization", "Basic abc123");
    expect(badPrefix.status).toBe(401);

    const tampered = `${victimToken.slice(0, -5)}xxxxx`;
    const tamperedRes = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${tampered}`);
    expect(tamperedRes.status).toBe(401);

    const meNoAuth = await request(app).get("/api/auth/me");
    expect(meNoAuth.status).toBe(401);

    const aiNoAuth = await request(app)
      .post("/api/tasks/ai-suggest")
      .send({ title: "Test" });
    expect(aiNoAuth.status).toBe(401);
  });

  it("prevents IDOR: attacker cannot read, update, or delete victim tasks", async () => {
    const listRes = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${attackerToken}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.tasks).toHaveLength(0);

    const putRes = await request(app)
      .put(`/api/tasks/${victimTaskId}`)
      .set("Authorization", `Bearer ${attackerToken}`)
      .send({ title: "Hacked" });
    expect(putRes.status).toBe(404);

    const delRes = await request(app)
      .delete(`/api/tasks/${victimTaskId}`)
      .set("Authorization", `Bearer ${attackerToken}`);
    expect(delRes.status).toBe(404);
  });

  it("prevents userId spoofing (mass assignment) on task creation", async () => {
    const createRes = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${attackerToken}`)
      .send({
        title: "Spoof attempt",
        userId: victimId,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.task.userId).not.toBe(victimId);

    // Clean up attacker task
    await request(app)
      .delete(`/api/tasks/${createRes.body.task._id}`)
      .set("Authorization", `Bearer ${attackerToken}`);
  });

  it("safely escapes regex special characters in ?search= (ReDoS protection)", async () => {
    const res = await request(app)
      .get("/api/tasks")
      .query({ search: "(100%)[.*" })
      .set("Authorization", `Bearer ${victimToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.tasks)).toBe(true);
  });

  it("rejects invalid ObjectId params with 400", async () => {
    const res = await request(app)
      .put("/api/tasks/not-a-valid-id")
      .set("Authorization", `Bearer ${victimToken}`)
      .send({ status: "Completed" });

    expect(res.status).toBe(400);
  });

  it("enforces 100kb JSON body limit", async () => {
    const oversized = "a".repeat(120 * 1024);
    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${victimToken}`)
      .send({ title: oversized });

    expect(res.status).toBe(413);
  });
});
