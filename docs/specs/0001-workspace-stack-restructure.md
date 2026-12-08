# 0001. Workspace & Stack Restructure

**Date**: 2026-12-08
**Status**: Proposed

## Summary

This decision splits the repository into two independent TypeScript applications (`backend/` and `frontend/`) so the Express API and the Next.js web app can build and deploy separately. It also establishes `tsx` for backend TypeScript execution, Zod for runtime request validation, and `cors` for cross origin requests. Choosing independent folders over a single monorepo workspace keeps deployment to Render or Railway and Vercel simple within a two day assessment timeline.

## Context

The repository currently holds an ES Module JavaScript Express 5 API at the root level with Mongoose connected to MongoDB. The technical assessment requires a full stack application with a separate Express REST API, a Next.js App Router frontend styled with Tailwind CSS, strong type safety, and runtime validation, plus separate cloud deployment targets (Vercel for the frontend, Render or Railway for the backend). Keeping the backend at the repository root would mix frontend and backend dependencies and complicate deployment.

> ⚠️ Premise note: The assessment domain (users and owned tasks) has relational structure, and the existing stack already uses MongoDB with Mongoose. We keep MongoDB as the primary database to honor the assessment requirement and existing setup, rather than migrating to a relational database.

## Options considered

### Option 1: Independent TypeScript folders (`backend/` and `frontend/`)

Move the Express API into `backend/` with its own `package.json`, `tsconfig.json`, `tsx` dev runner, Zod validation, and `cors` middleware, and scaffold a Next.js App Router TypeScript app with Tailwind CSS (`src/` layout) inside `frontend/`. Each app manages its own dependencies and deploys independently (basis: assessment deliverables for separate Vercel and Render or Railway deploys).

**Pros**:
- Simple independent deployments to Vercel (`frontend/`) and Render or Railway (`backend/`) with zero workspace hoisting issues.
- Full TypeScript type safety and Zod runtime validation across both apps.

**Cons**:
- Shared types or schemas are not automatically imported from a shared package unless copied or later extracted.
- Running `npm install` must be done separately in `backend/` and `frontend/`.

### Option 2: npm workspaces monorepo at repository root

Configure a root `package.json` with `"workspaces": ["backend", "frontend", "packages/shared"]` so dependencies hoist to the root and a shared package exports Zod schemas.

**Pros**:
- Single root `npm install` and shared TypeScript types between backend and frontend.

**Cons**:
- Hosting platforms (especially Render and Railway) often require extra root directory and build filter configuration when deploying workspace monorepos, adding friction under a two day deadline.

### Option 3: Keep JavaScript in `backend/` and use TypeScript only in `frontend/`

Move the existing `.js` files into `backend/` without converting to TypeScript, and add TypeScript only to `frontend/`.

**Pros**:
- Faster initial file move with no `tsconfig.json` or `tsx` setup on the backend.

**Cons**:
- Misses backend TypeScript type safety and breaks Zod type inference (`z.infer`) on Express request handlers, which weakens the assessment's Type Safety evaluation criteria.

## Decision

**Chosen option**: Option 1: Independent TypeScript folders (`backend/` and `frontend/`).

We will restructure the repository into two standalone TypeScript applications (`backend/` using Express 5, Mongoose 9, `tsx`, Zod, and `cors`; `frontend/` using Next.js App Router, TypeScript, Tailwind CSS, and `src/` layout) with independent `package.json` and `.env.example` files.

**Implementation skills**: `nodejs-backend-patterns` (`wshobson/agents`, `.agents/skills/nodejs-backend-patterns/`) · `mongodb-connection` (`mongodb/agent-skills`, `.agents/skills/mongodb-connection/`) · `typescript-advanced-types` (`wshobson/agents`, `.agents/skills/typescript-advanced-types/`) · `vercel-react-best-practices` (`vercel-labs/agent-skills`, `.agents/skills/vercel-react-best-practices/`) · `tailwind-design-system` (`wshobson/agents`, `.agents/skills/tailwind-design-system/`)

## Rationale

Independent `backend/` and `frontend/` directories directly match the assessment's requirement for modular separation and separate deployments to Render or Railway and Vercel without monorepo build filter overhead (basis: `README.md` and assessment deliverables). Converting `backend/` to TypeScript with `tsx` for development and `tsc` for production builds enables end to end Zod schema inference (`z.infer`) and satisfies the Type Safety evaluation criterion (basis: Zod documentation). Wiring `cors` via `FRONTEND_URL` from the start prevents blocked browser requests as soon as the frontend connects to the backend.

## Proposed stack

| Layer | Choice | Reason |
|---|---|---|
| Language | TypeScript (both `backend/` and `frontend/`) | Satisfies assessment type safety criteria and enables Zod type inference across API and UI (basis: Zod documentation). |
| Backend runtime & framework | Node.js 18+, Express 5, `tsx` (dev), `tsc` (build) | Preserves the existing Express 5 setup while adding fast ESM TypeScript execution and clean production compilation (basis: `AGENTS.md`). |
| Frontend framework & styling | Next.js (App Router, `src/` layout), Tailwind CSS | Matches the assessment's required Next.js App Router and Tailwind CSS stack with clean route and component separation (basis: Next.js documentation). |
| Validation & HTTP security | Zod, `cors` (configured via `FRONTEND_URL`) | Provides runtime payload validation with inferred types and enables cross origin requests from the Next.js frontend. |
| Primary DB | MongoDB with Mongoose 9 | Keeps the existing MongoDB Atlas connection and Mongoose ODM already configured in the repository (basis: `AGENTS.md`). |
| Hosting | Vercel (`frontend/`), Render or Railway (`backend/`) | Matches the assessment's recommended deployment targets with zero monorepo lockfile friction. |

## Consequences

**Positive**:
- Both apps can be built, started, and deployed independently with clear environment templates (`.env.example` in root, `backend/`, and `frontend/`).
- TypeScript strict mode and Zod validation catch malformed payloads and type mismatches before runtime.

**Negative / tradeoffs**:
- Installing packages and running dev servers requires two terminal commands (one in `backend/`, one in `frontend/`).
- Request and response types must be kept in sync between `backend/` and `frontend/` manually unless a shared package is added later.

**Neutral**:
- Existing root source files (`index.js`, `db/`, `models/`, `controllers/`, `routes/`) will move into `backend/src/` and convert from `.js` to `.ts`.

## Follow-up

- [ ] `typescript-advanced-types` conventions not yet in root `AGENTS.md` `## Rules`; these apply to every file in the project and belong at root level
- [ ] `tailwind-design-system` and `vercel-react-best-practices` conventions belong in `frontend/AGENTS.md` once `frontend/` is scaffolded
- [ ] `better-auth-best-practices` (`better-auth/skills`, `.agents/skills/better-auth-best-practices/`) is installed for Feature 4 (`User authentication & protected access`) and should be referenced when designing auth
- [ ] Run Feature 2 (`/architect data model & API contract`) and Feature 3 (`/architect design system & motion foundation`) before building the full UI and data slices

## References

**Project sources**:
- `AGENTS.md`: existing Node.js, Express 5, and Mongoose 9 stack and conventions
- `docs/scope/scope.md`: Tracer Bullet build approach and Alpha workflow tier

**Practices & standards**:
- Independent service directories for separate PaaS and static/edge hosting deployments

**Links**:
- Next.js App Router Installation: https://nextjs.org/docs
- Tailwind CSS: https://tailwindcss.com
- Zod Documentation: https://zod.dev
