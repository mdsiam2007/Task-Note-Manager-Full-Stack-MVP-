# 0005. Core Task Dashboard & Authentication

**Date**: 2026-12-08
**Status**: Approved

## Summary

Defines the Next.js App Router authentication pages (`/login`, `/register`), JWT session persistence (`AuthContext` + `GET /api/auth/me`), and the protected Task Dashboard (`/`) with full CRUD operations and Lightswind-style summary charts.

## Authentication & Session Persistence

- **Routes**: `/login` and `/register` with Zod client-side validation (`src/lib/validators.ts`), inline field errors, loading states, and API error/success banners.
- **API Endpoints**:
  - `POST ${NEXT_PUBLIC_API_URL}/api/auth/register` (`name`, `email`, `password`)
  - `POST ${NEXT_PUBLIC_API_URL}/api/auth/login` (`email`, `password`)
  - `GET ${NEXT_PUBLIC_API_URL}/api/auth/me` (Bearer token verification on mount/refresh)
- **Persistence**: JWT stored in `localStorage` (`taskflow_token`). `AuthContext` (`src/context/AuthContext.tsx`) hydrates on mount, verifies the token against `GET /api/auth/me`, clears invalid/expired tokens, and exposes `user`, `token`, `isLoading`, `login`, `register`, `logout`.
- **Route Protection**: Dashboard (`/`) redirects unauthenticated users to `/login`; `/login` and `/register` redirect authenticated users to `/`.

## Protected Dashboard (`/`)

- **Navbar**: Brand mark, authenticated user name/email badge, Light/Dark theme toggle, and Logout button.
- **Summary Charts**: Renders `TaskSummaryCharts` computed from the user's tasks (Completion Rate ring + Priority Breakdown).
- **Task CRUD**:
  - `GET /api/tasks` — Fetches tasks belonging to the logged-in user.
  - `POST /api/tasks` — Creates a new task via `TaskFormModal` (Zod-validated: `title` required, `description` optional, `status`: `Pending | Completed`, `priority`: `Low | Medium | High`).
  - `PUT /api/tasks/:id` — Toggles `Pending` ↔ `Completed` inline or updates task details via `TaskFormModal`.
  - `DELETE /api/tasks/:id` — Deletes a task with immediate UI update and error rollback if the request fails.
- **Task View**: Responsive grid/list of `TaskCard` items with status toggle button, priority badge, timestamps, edit trigger, and delete action.
