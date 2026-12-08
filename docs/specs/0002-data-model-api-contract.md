# 0002. Data Model & API Contract

**Date**: 2026-12-08
**Status**: Approved

## Summary

Defines the MongoDB/Mongoose data models (`User` managed by Better Auth and `Task` via Mongoose), strict Zod validation schemas, REST API endpoints, and standardized JSON error format for the Task & Note Manager backend.

## Data Models

### User (Better Auth `user` collection)

Managed by Better Auth (`mongodbAdapter`) in MongoDB:
- `id` (`string`, mapped to `_id`): Unique user identifier
- `name` (`string`, required): Display name (2–100 chars)
- `email` (`string`, required, unique): Lowercase trimmed email address
- `emailVerified` (`boolean`, default `false`)
- `createdAt` / `updatedAt` (`Date`)

### Task (Mongoose `tasks` collection)

Defined in `backend/src/models/task.model.ts`:
- `_id` (`ObjectId`): Primary key
- `title` (`string`, required, trimmed, 1–200 chars)
- `description` (`string`, optional, trimmed, max 2000 chars, default `""`)
- `status` (`enum`: `'Pending' | 'Completed'`, default `'Pending'`)
- `priority` (`enum`: `'Low' | 'Medium' | 'High'`, default `'Medium'`)
- `userId` (`string`, required, indexed): References the authenticated Better Auth user ID
- `createdAt` / `updatedAt` (`Date`, via Mongoose `timestamps: true`)

Compound index on `{ userId: 1, createdAt: -1 }` for fast per-user listing.

## Zod Validation Schemas

- `registerSchema`: `{ name: string (2..100), email: email, password: string (8..128) }`
- `loginSchema`: `{ email: email, password: string (1..128) }`
- `createTaskSchema`: `{ title: string (1..200), description?: string (max 2000), status?: 'Pending' | 'Completed', priority?: 'Low' | 'Medium' | 'High' }`
- `updateTaskSchema`: Partial of `createTaskSchema` with `.refine()` requiring at least one field.
- `taskQuerySchema`: `{ search?: string, status?: 'Pending' | 'Completed', priority?: 'Low' | 'Medium' | 'High' }`
- `objectIdParamSchema`: `{ id: string }` matching 24-hex MongoDB ObjectId.

## REST Endpoints

Base URL: `/api` (plus `GET /health` -> `200 { status: "ok" }`).

### Auth (`/api/auth`)
- `POST /api/auth/register` -> `201 { token, user: { id, name, email } }`
- `POST /api/auth/login` -> `200 { token, user: { id, name, email } }`
- `GET /api/auth/me` (protected) -> `200 { user: { id, name, email } }`

### Tasks (`/api/tasks`, all protected by `requireAuth`)
- `GET /api/tasks?search=&status=&priority=` -> `200 { tasks: Task[] }` (strictly filtered by `userId: req.user.id`, sorted `createdAt: -1`)
- `POST /api/tasks` -> `201 { task: Task }` (forces `userId: req.user.id`)
- `PUT /api/tasks/:id` -> `200 { task: Task }` or `404` if not found or not owned by `req.user.id`
- `DELETE /api/tasks/:id` -> `200 { message: "Task deleted", deletedId: id }` or `404` if not found or not owned by `req.user.id`

## Standardized Error Format

All errors return JSON with appropriate HTTP status codes (`400`, `401`, `404`, `409`, `429`, `500`):

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable error summary",
    "details": [
      { "field": "title", "message": "Title is required" }
    ]
  }
}
```

Stack traces are never returned in `production`.
