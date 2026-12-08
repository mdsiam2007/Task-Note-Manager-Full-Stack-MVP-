import { ApiError, type AuthResponse, type Task, type User } from "@/types";
import type { TaskFormInput } from "@/lib/validators";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/^\uFEFF/, "")
    .trim()
    .replace(/\/+$/, "") || "http://localhost:7000";

function normalizeUser(raw: Record<string, unknown>): User {
  const id = String(raw.id ?? raw._id ?? "");
  return {
    id,
    _id: raw._id ? String(raw._id) : undefined,
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    createdAt: raw.createdAt ? String(raw.createdAt) : undefined,
  };
}

function normalizeTask(raw: Record<string, unknown>): Task {
  const id = String(raw.id ?? raw._id ?? "");
  return {
    id,
    _id: raw._id ? String(raw._id) : undefined,
    title: String(raw.title ?? ""),
    description: raw.description ? String(raw.description) : "",
    status: raw.status === "Completed" ? "Completed" : "Pending",
    priority:
      raw.priority === "High" || raw.priority === "Low"
        ? raw.priority
        : "Medium",
    userId: String(raw.userId ?? ""),
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
    updatedAt: String(raw.updatedAt ?? new Date().toISOString()),
  };
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Please check your connection and try again.",
      0,
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : null;

  if (!response.ok) {
    const nestedError =
      payload &&
      typeof payload.error === "object" &&
      payload.error !== null &&
      "message" in payload.error &&
      typeof (payload.error as { message?: unknown }).message === "string"
        ? (payload.error as { message: string }).message
        : null;
    const message =
      nestedError ||
      (payload && typeof payload.message === "string" && payload.message) ||
      (payload && typeof payload.error === "string" && payload.error) ||
      `Request failed with status ${response.status}`;
    throw new ApiError(message, response.status, payload?.errors);
  }

  return payload as T;
}

export const authApi = {
  async register(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const res = await request<Record<string, unknown>>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    });
    const inner = (res.data as Record<string, unknown> | undefined) ?? res;
    return {
      token: String(inner.token ?? ""),
      user: normalizeUser((inner.user as Record<string, unknown>) ?? {}),
    };
  },

  async login(data: {
    email: string;
    password: string;
  }): Promise<AuthResponse> {
    const res = await request<Record<string, unknown>>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    });
    const inner = (res.data as Record<string, unknown> | undefined) ?? res;
    return {
      token: String(inner.token ?? ""),
      user: normalizeUser((inner.user as Record<string, unknown>) ?? {}),
    };
  },

  async me(token: string): Promise<User> {
    const res = await request<Record<string, unknown>>(
      "/api/auth/me",
      { method: "GET" },
      token,
    );
    const inner = (res.data as Record<string, unknown> | undefined) ?? res;
    const rawUser =
      (inner.user as Record<string, unknown> | undefined) ?? inner;
    return normalizeUser(rawUser);
  },
};

export const tasksApi = {
  async list(token: string): Promise<Task[]> {
    const res = await request<Record<string, unknown> | unknown[]>(
      "/api/tasks",
      { method: "GET" },
      token,
    );
    const rawList = Array.isArray(res)
      ? res
      : Array.isArray(res.tasks)
        ? res.tasks
        : Array.isArray(res.data)
          ? res.data
          : [];
    return rawList.map((item) =>
      normalizeTask(item as Record<string, unknown>),
    );
  },

  async create(token: string, input: TaskFormInput): Promise<Task> {
    const res = await request<Record<string, unknown>>(
      "/api/tasks",
      {
        method: "POST",
        body: JSON.stringify(input),
      },
      token,
    );
    const inner = (res.data as Record<string, unknown> | undefined) ?? res;
    const rawTask =
      (inner.task as Record<string, unknown> | undefined) ?? inner;
    return normalizeTask(rawTask);
  },

  async update(
    token: string,
    id: string,
    input: Partial<TaskFormInput>,
  ): Promise<Task> {
    const res = await request<Record<string, unknown>>(
      `/api/tasks/${id}`,
      {
        method: "PUT",
        body: JSON.stringify(input),
      },
      token,
    );
    const inner = (res.data as Record<string, unknown> | undefined) ?? res;
    const rawTask =
      (inner.task as Record<string, unknown> | undefined) ?? inner;
    return normalizeTask(rawTask);
  },

  async remove(token: string, id: string): Promise<void> {
    await request<unknown>(
      `/api/tasks/${id}`,
      { method: "DELETE" },
      token,
    );
  },

  async aiSuggest(
    token: string,
    title: string,
  ): Promise<{ description: string; priority: "Low" | "Medium" | "High" }> {
    return request<{ description: string; priority: "Low" | "Medium" | "High" }>(
      "/api/tasks/ai-suggest",
      {
        method: "POST",
        body: JSON.stringify({ title }),
      },
      token,
    );
  },
};
