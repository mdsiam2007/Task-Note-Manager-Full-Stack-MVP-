# Scope: Task & Note Manager

A full stack task and note manager where registered users can sign in, create, update, delete, search, and filter their own tasks across separate backend and frontend apps.

**Build approach:** Tracer Bullet (vertical slices; each feature built end to end through every layer, working).
**Workflow:** Alpha (after `/develop`, run `/check verify` on the real app). The project default level of rigor. `/architect` is the recommended first stop for a feature with a real decision, but skippable when you already know the build. Any feature can carry its own tag (e.g. `· Beta`) to do more or less.

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use `/develop` and skip `/architect`. You decide when a feature is `done`._

## At a glance

| # | Feature | Phase | Status |
|---|---|---|---|
| A | Initial Todo API | Existing | existing |
| 1 | Workspace & stack restructure | Foundation | done |
| 2 | Data model & API contract | Foundation | done |
| 3 | Design system & motion foundation | Foundation | done |
| 4 | User authentication & protected access | Slice 1 | done |
| 5 | Core task creation & dashboard list | Slice 1 | done |
| 6 | Task editing, completion toggle & deletion | Slice 2 | done |
| 7 | Search & status/priority filtering | Slice 2 | done |
| 8 | Error feedback, responsive polish & deployment prep | Slice 3 | done |

## Existing work

### A. Initial Todo API · existing
Pre workflow Express JavaScript Todo CRUD prototype, now superseded by the TypeScript `backend/` and `frontend/` apps.

## Foundations

### 1. Workspace & stack restructure · done
Separate the repository into dedicated `backend/` and `frontend/` folders, set up type safety and request validation, and keep root setup docs clear.
**Done when:** both backend and frontend apps boot locally from separate folders, and shared environment templates are documented.
- [x] Design it (spec): `/architect workspace & stack restructure`
- [x] Build it: `/develop workspace & stack restructure`
   - [x] Restructure backend into `backend/` with TypeScript, `tsx`, Zod, and `cors`
   - [x] Scaffold `frontend/` Next.js App Router app with TypeScript and Tailwind CSS
   - [x] Align `.env.example` files and root README setup commands
- [x] Verify it: `/check verify workspace & stack restructure`
Spec 0001 · code in `backend/`, `frontend/`

### 2. Data model & API contract · done
Define the user and task data schemas (`title`, `description`, `status`, `priority`, `userId`, timestamps), REST endpoints, validation rules, and error format.
**Done when:** schemas, validation rules, and API routes for auth and user owned tasks are agreed and ready to build.
- [x] Design it (spec): `/architect data model & API contract`
- [x] Build it: `/develop data model & API contract`
- [x] Verify it: `/check verify data model & API contract`
Spec 0002 · code in `backend/src/models/`, `backend/src/schemas/`, `backend/src/routes/`

### 3. Design system & motion foundation · done
Establish the responsive layout, utility first styling foundation, curated UI component primitives, task summary chart components, and smooth motion patterns for auth and dashboard views.
**Done when:** layout primitives, responsive breakpoints, chart and card components, and animation guidelines are defined for both desktop and mobile screens.
- [x] Design it (spec): `/architect design system & motion foundation`
- [x] Build it: `/develop design system & motion foundation`
- [x] Verify it: `/check verify design system & motion foundation`
Spec 0003 · code in `frontend/src/components/ui/`, `frontend/src/lib/motion.ts`

## Slice 1: Core task loop

### 4. User authentication & protected access · done · Beta
Allow users to register, sign in with hashed credentials, stay signed in across page refreshes, and protect private task routes.
**Done when:** a user can register and sign in, unauthenticated requests to task routes fail with 401, and refreshing the browser keeps the session active.
- [x] Design it (spec): `/architect user authentication & protected access`
- [x] Build it: `/develop user authentication & protected access`
- [x] Verify it: `/check verify user authentication & protected access`
- [x] Test it: `/test user authentication & protected access`
Spec 0004 · code in `backend/src/lib/auth.ts`, `backend/src/middleware/auth.middleware.ts`, `frontend/src/context/AuthContext.tsx`

### 5. Core task creation & dashboard list · done
Signed in users can create a new task with title, description, status, and priority, view task summary charts, and see only their own tasks in the protected dashboard.
**Done when:** creating a task saves it to the database for the current user, and the dashboard renders summary metrics and only that user's tasks in a clean grid or list.
- [x] Design it (spec): `/architect core task creation & dashboard list`
- [x] Build it: `/develop core task creation & dashboard list`
- [x] Verify it: `/check verify core task creation & dashboard list`
Spec 0005 · code in `backend/src/controllers/task.controller.ts`, `frontend/src/app/page.tsx`

## Slice 2: Task management & discovery

### 6. Task editing, completion toggle & deletion · done
Signed in users can edit any of their tasks, toggle completion status between Pending and Completed, and delete tasks with clear visual feedback.
**Done when:** edits, status toggles, and deletions persist in the database, update the dashboard immediately, and reject access to another user's task.
- [x] Build it: `/develop task editing, completion toggle & deletion`
- [x] Verify it: `/check verify task editing, completion toggle & deletion`
code in `backend/src/controllers/task.controller.ts`, `frontend/src/components/dashboard/TaskCard.tsx`

### 7. Search & status/priority filtering · done
Provide a search bar and filter controls for status and priority so users can quickly locate specific tasks.
**Done when:** typing a search query or choosing a status or priority filter updates the displayed tasks accurately, with clear empty states.
- [x] Design it (spec): `/architect search & status/priority filtering`
- [x] Build it: `/develop search & status/priority filtering`
- [x] Verify it: `/check verify search & status/priority filtering`
Spec 0007 · code in `frontend/src/components/dashboard/TaskFilterBar.tsx`

## Slice 3: Polish & deployment

### 8. Error feedback, responsive polish & deployment prep · done
Harden client and server error messages, verify mobile and desktop layouts, configure cross origin access and production environment variables, and update the root README.
**Done when:** API and UI errors show helpful messages, layouts work cleanly on mobile and desktop, and the README covers local setup, environment variables, and live deployment.
- [x] Build it: `/develop error feedback, responsive polish & deployment prep`
- [x] Verify it: `/check verify error feedback, responsive polish & deployment prep`
code in `backend/src/app.ts`, `README.md`, `backend/.env.example`, `frontend/.env.example`

## Legend

**The decision box.** Every feature carries exactly one, the sub task whose label ends with `(spec)`. Its wording varies (`Design it (spec)` normally, `Decide the stack (spec)` on Stack & architecture), so skills locate it by that `(spec)` suffix, never by an exact label. Every other box is an execution box and `/architect` never ticks one.

- **Next step** = the first unticked box (always a command or a tracked milestone).
- **needs a decision** = run `/architect` first; otherwise straight to `/develop`. The tag drops once the spec is captured.
- **Status** `planned` → `in-progress` → `done`, plus `existing` (pre workflow) and `dropped` (de scoped, kept for history).
- **Workflow tier tag** beside a heading (e.g. `· Beta`) sets that one feature's rigor above or below the project default; no tag inherits the default.
- **Workflow** (header line) is the project default, what runs after `/develop`: **Alpha** = `/check verify`; **Beta** = `/check verify` then `/test`.
- **Pointer line** (`spec <n> · code in <path>`): the spec link added by `/architect`, the code path by `/develop`.
