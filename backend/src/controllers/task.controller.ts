import type { Request, Response } from "express";
import type { FilterQuery } from "mongoose";
import { env } from "../config/env.js";
import { type ITask, Task } from "../models/task.model.js";
import type {
  AiSuggestInput,
  CreateTaskInput,
  TaskQueryInput,
  UpdateTaskInput,
} from "../schemas/task.schema.js";
import { AppError, asyncHandler } from "../utils/errors.js";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getUserId(req: Request): string {
  if (!req.user?.id) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }
  return req.user.id;
}

/**
 * GET /api/tasks
 * Fetches tasks owned by the authenticated user, with optional search, status, and priority filters.
 */
export const getTasks = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = getUserId(req);
  const query = (res.locals.validated as { query?: TaskQueryInput } | undefined)?.query ?? {};

  const filter: FilterQuery<ITask> = { userId };

  if (query.status) {
    filter.status = query.status;
  }

  if (query.priority) {
    filter.priority = query.priority;
  }

  if (query.search) {
    const regex = new RegExp(escapeRegex(query.search), "i");
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const tasks = await Task.find(filter).sort({ createdAt: -1 }).lean();
  res.status(200).json({ tasks });
});

/**
 * POST /api/tasks
 * Creates a new task owned by the authenticated user.
 */
export const createTask = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = getUserId(req);
  const body = req.body as CreateTaskInput;

  const task = await Task.create({
    title: body.title,
    description: body.description,
    status: body.status,
    priority: body.priority,
    userId,
  });

  res.status(201).json({ task });
});

/**
 * PUT /api/tasks/:id
 * Updates an existing task only if it belongs to the authenticated user.
 */
export const updateTask = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = getUserId(req);
  const id = String(req.params.id);
  const updates = req.body as UpdateTaskInput;

  const task = await Task.findOneAndUpdate(
    { _id: id, userId },
    { $set: updates },
    { new: true, runValidators: true }
  ).lean();

  if (!task) {
    throw new AppError(404, "TASK_NOT_FOUND", "Task not found");
  }

  res.status(200).json({ task });
});

/**
 * DELETE /api/tasks/:id
 * Deletes a task only if it belongs to the authenticated user.
 */
export const deleteTask = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const userId = getUserId(req);
  const id = String(req.params.id);

  const deleted = await Task.findOneAndDelete({ _id: id, userId }).lean();
  if (!deleted) {
    throw new AppError(404, "TASK_NOT_FOUND", "Task not found");
  }

  res.status(200).json({
    message: "Task deleted successfully",
    deletedId: id,
  });
});

/**
 * POST /api/tasks/ai-suggest
 * Uses Groq AI (env.GROQ_API_KEY) to suggest a concise task description and priority.
 */
export const aiSuggestTask = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { title } = req.body as AiSuggestInput;

  if (!env.GROQ_API_KEY) {
    throw new AppError(503, "AI_NOT_CONFIGURED", "AI suggestions are not configured on the server");
  }

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-20b",
      temperature: 0.3,
      max_tokens: 250,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            'You are a concise productivity assistant. Given a task title, return strict JSON with exactly two keys: "description" (1 to 2 actionable sentences under 220 chars) and "priority" (one of "Low", "Medium", "High").',
        },
        {
          role: "user",
          content: `Task title: ${title}`,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new AppError(502, "AI_PROVIDER_ERROR", "Unable to generate AI suggestion right now");
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawContent = data.choices?.[0]?.message?.content ?? "{}";

  let parsedContent: { description?: unknown; priority?: unknown } = {};
  try {
    parsedContent = JSON.parse(rawContent) as { description?: unknown; priority?: unknown };
  } catch {
    parsedContent = {};
  }

  const description =
    typeof parsedContent.description === "string" && parsedContent.description.trim()
      ? parsedContent.description.trim().slice(0, 500)
      : `Complete "${title}" and review all acceptance details.`;

  const priority =
    parsedContent.priority === "High" ||
    parsedContent.priority === "Medium" ||
    parsedContent.priority === "Low"
      ? parsedContent.priority
      : "Medium";

  res.status(200).json({ description, priority });
});
