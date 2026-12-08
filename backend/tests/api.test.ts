import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { dbConnect, dbDisconnect, getMongoConnection } from "../src/db/index.js";
import { resetAuthInstance } from "../src/lib/auth.js";
import { Task } from "../src/models/task.model.js";

const app = createApp();
const runId = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const userA = {
  name: "Test User A",
  email: `usera_${runId}@example.com`,
  password: "Password123!",
};
const userB = {
  name: "Test User B",
  email: `userb_${runId}@example.com`,
  password: "Password123!",
};

let tokenA = "";
let userIdA = "";
let tokenB = "";
let createdTaskId = "";

beforeAll(async () => {
  process.env.NODE_ENV = "test";
  await dbConnect();
  resetAuthInstance();
});

afterAll(async () => {
  try {
    const { db } = getMongoConnection();
    const userIds = [userIdA].filter(Boolean);
    if (userIds.length > 0) {
      await Task.deleteMany({ userId: { $in: userIds } });
    }
    await db
      .collection("user")
      .deleteMany({ email: { $in: [userA.email, userB.email] } });
  } finally {
    await dbDisconnect();
  }
});

describe("Backend API Integration", () => {
  it("GET /health returns 200 ok", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("POST /api/auth/register creates User A and returns JWT + user", async () => {
    const res = await request(app).post("/api/auth/register").send(userA);
    expect(res.status).toBe(201);
    expect(typeof res.body.token).toBe("string");
    expect(res.body.token.length).toBeGreaterThan(20);
    expect(res.body.user).toMatchObject({
      name: userA.name,
      email: userA.email,
    });
    tokenA = res.body.token;
    userIdA = res.body.user.id;
  });

  it("POST /api/auth/register rejects duplicate email with 409", async () => {
    const res = await request(app).post("/api/auth/register").send(userA);
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe("USER_EXISTS");
  });

  it("POST /api/auth/login authenticates User A and rejects wrong password", async () => {
    const badRes = await request(app)
      .post("/api/auth/login")
      .send({ email: userA.email, password: "WrongPassword!" });
    expect(badRes.status).toBe(401);

    const okRes = await request(app)
      .post("/api/auth/login")
      .send({ email: userA.email, password: userA.password });
    expect(okRes.status).toBe(200);
    expect(typeof okRes.body.token).toBe("string");
    tokenA = okRes.body.token;
  });

  it("GET /api/auth/me requires valid JWT", async () => {
    const unauth = await request(app).get("/api/auth/me");
    expect(unauth.status).toBe(401);

    const invalid = await request(app)
      .get("/api/auth/me")
      .set("Authorization", "Bearer invalid.jwt.token");
    expect(invalid.status).toBe(401);

    const valid = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(valid.status).toBe(200);
    expect(valid.body.user.email).toBe(userA.email);
  });

  it("Task CRUD & filtering works for authenticated user", async () => {
    const createRes = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({
        title: "Prepare assessment submission",
        description: "Verify backend tests and build",
        priority: "High",
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.task.title).toBe("Prepare assessment submission");
    expect(createRes.body.task.status).toBe("Pending");
    expect(createRes.body.task.priority).toBe("High");
    expect(createRes.body.task.userId).toBe(userIdA);
    createdTaskId = createRes.body.task._id;

    const listRes = await request(app)
      .get("/api/tasks?search=assessment&priority=High")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.tasks).toHaveLength(1);

    const updateRes = await request(app)
      .put(`/api/tasks/${createdTaskId}`)
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ status: "Completed" });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.task.status).toBe("Completed");
  });

  it("Enforces strict user ownership isolation between User A and User B", async () => {
    const regB = await request(app).post("/api/auth/register").send(userB);
    expect(regB.status).toBe(201);
    tokenB = regB.body.token;

    const listB = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${tokenB}`);
    expect(listB.status).toBe(200);
    expect(listB.body.tasks).toHaveLength(0);

    const updateAsB = await request(app)
      .put(`/api/tasks/${createdTaskId}`)
      .set("Authorization", `Bearer ${tokenB}`)
      .send({ title: "Hijacked" });
    expect(updateAsB.status).toBe(404);

    const deleteAsB = await request(app)
      .delete(`/api/tasks/${createdTaskId}`)
      .set("Authorization", `Bearer ${tokenB}`);
    expect(deleteAsB.status).toBe(404);
  });

  it("DELETE /api/tasks/:id deletes User A task", async () => {
    const delRes = await request(app)
      .delete(`/api/tasks/${createdTaskId}`)
      .set("Authorization", `Bearer ${tokenA}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.deletedId).toBe(createdTaskId);

    const afterDel = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${tokenA}`);
    expect(afterDel.status).toBe(200);
    expect(afterDel.body.tasks).toHaveLength(0);
  });
});
