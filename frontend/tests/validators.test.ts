import { describe, expect, it } from "vitest";
import {
  extractFieldErrors,
  loginSchema,
  registerSchema,
  taskSchema,
} from "../src/lib/validators";

describe("Frontend Zod Validators", () => {
  it("accepts valid login credentials", () => {
    const result = loginSchema.safeParse({
      email: "  siam@example.com  ",
      password: "Password123",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.email).toBe("siam@example.com");
    }
  });

  it("rejects invalid email and short password on login", () => {
    const result = loginSchema.safeParse({
      email: "not-an-email",
      password: "123",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = extractFieldErrors(result.error);
      expect(errors.email).toBe("Enter a valid email address");
      expect(errors.password).toBe("Password must be at least 6 characters");
    }
  });

  it("rejects mismatched passwords on registration", () => {
    const result = registerSchema.safeParse({
      name: "Siam",
      email: "siam@example.com",
      password: "Password123",
      confirmPassword: "DifferentPassword",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = extractFieldErrors(result.error);
      expect(errors.confirmPassword).toBe("Passwords do not match");
    }
  });

  it("applies default empty description on valid task input", () => {
    const result = taskSchema.safeParse({
      title: "  Write frontend tests  ",
      status: "Pending",
      priority: "High",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Write frontend tests");
      expect(result.data.description).toBe("");
    }
  });

  it("rejects empty task title and title over 120 chars", () => {
    const empty = taskSchema.safeParse({
      title: "   ",
      status: "Pending",
      priority: "Low",
    });
    expect(empty.success).toBe(false);

    const tooLong = taskSchema.safeParse({
      title: "a".repeat(121),
      status: "Pending",
      priority: "Low",
    });
    expect(tooLong.success).toBe(false);
  });
});
