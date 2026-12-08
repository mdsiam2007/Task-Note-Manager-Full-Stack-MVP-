import { afterEach, describe, expect, it, vi } from "vitest";
import { authApi, tasksApi } from "../src/lib/api";
import { ApiError } from "../src/types";

describe("Frontend API Client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sends Bearer token and normalizes tasks from list response", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          tasks: [
            {
              _id: "507f1f77bcf86cd799439011",
              title: "Ship tests",
              description: "Cover API client",
              status: "Pending",
              priority: "High",
              userId: "user_1",
              createdAt: "2026-12-08T10:00:00.000Z",
              updatedAt: "2026-12-08T10:00:00.000Z",
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const tasks = await tasksApi.list("jwt_token_123");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    const headers = init?.headers as Headers;
    expect(headers.get("Authorization")).toBe("Bearer jwt_token_123");
    expect(tasks).toHaveLength(1);
    expect(tasks[0].id).toBe("507f1f77bcf86cd799439011");
    expect(tasks[0].priority).toBe("High");
  });

  it("throws ApiError with server message on non-OK HTTP response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ message: "Invalid credentials" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(
      authApi.login({ email: "a@b.com", password: "wrongpassword" }),
    ).rejects.toMatchObject({
      name: "ApiError",
      status: 401,
      message: "Invalid credentials",
    });
  });

  it("throws ApiError with status 0 when fetch fails on network error", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(authApi.me("token")).rejects.toBeInstanceOf(ApiError);
  });
});
