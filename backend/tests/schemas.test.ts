import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "../src/schemas/auth.schema.js";
import {
  createTaskSchema,
  objectIdParamSchema,
  taskQuerySchema,
  updateTaskSchema,
} from "../src/schemas/task.schema.js";

describe("Auth Zod schemas", () => {
  it("accepts valid registration payload and normalizes email", () => {
    const parsed = registerSchema.parse({
      name: "  MD Siam  ",
      email: "  SIAM@Example.COM ",
      password: "Password123!",
    });
    expect(parsed).toEqual({
      name: "MD Siam",
      email: "siam@example.com",
      password: "Password123!",
    });
  });

  it("rejects short password on registration", () => {
    const result = registerSchema.safeParse({
      name: "MD Siam",
      email: "siam@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email on login", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "secret",
    });
    expect(result.success).toBe(false);
  });
});

describe("Task Zod schemas", () => {
  it("applies default status and priority on createTaskSchema", () => {
    const parsed = createTaskSchema.parse({ title: "Write tests" });
    expect(parsed).toEqual({
      title: "Write tests",
      description: "",
      status: "Pending",
      priority: "Medium",
    });
  });

  it("rejects empty title on createTaskSchema", () => {
    const result = createTaskSchema.safeParse({ title: "   " });
    expect(result.success).toBe(false);
  });

  it("requires at least one field on updateTaskSchema", () => {
    const result = updateTaskSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("validates 24-hex ObjectId parameter", () => {
    expect(objectIdParamSchema.safeParse({ id: "507f1f77bcf86cd799439011" }).success).toBe(true);
    expect(objectIdParamSchema.safeParse({ id: "invalid-id" }).success).toBe(false);
  });

  it("validates task query filters", () => {
    const parsed = taskQuerySchema.parse({
      search: "auth",
      status: "Completed",
      priority: "High",
    });
    expect(parsed).toEqual({
      search: "auth",
      status: "Completed",
      priority: "High",
    });
  });
});
