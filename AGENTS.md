# TaskFlow (mongo-db-todos)

## Stack

- **Language / Runtime**: TypeScript (strict mode), Node.js (v18+)
- **Backend**: Express 5, Mongoose 9, `better-auth` (MongoDB adapter + JWT plugin), Zod, `helmet`, `cors`, `express-rate-limit`, `tsx`
- **Frontend**: Next.js 16 (App Router, `src/` layout), Tailwind CSS v4, GSAP, Zod, `lucide-react`
- **Package manager**: `npm` (independent `backend/` and `frontend/` apps)

## Build approach

Tracer Bullet (vertical slices; each feature built end to end through every layer, working).

## Commands

```bash
# Backend (from backend/)
npm install
npm run dev      # tsx watch src/index.ts (port 7000)
npm run build    # tsc
npm test         # vitest run

# Frontend (from frontend/)
npm install
npm run dev      # next dev (port 3000)
npm run lint     # eslint
npm run build    # next build
```

## Specs

Stored in `docs/specs/`. Format: `docs/specs/NNNN-title.md`.

## Rules

- Keep `backend/` and `frontend/` as independent TypeScript applications.
- Use Zod for runtime validation on all backend API inputs and frontend forms.
- Protect all `/api/tasks*` and `/api/auth/me` endpoints with `requireAuth` JWT middleware, scoping every query and mutation to `req.user.id`.
- Respect `prefers-reduced-motion` and clean up GSAP animations via `gsap.context()` on unmount.

## Agent skills

- [mongodb-connection](.agents/skills/mongodb-connection/): `mongodb/agent-skills`, MongoDB client connection pooling, timeouts, and error handling
- [nodejs-backend-patterns](.agents/skills/nodejs-backend-patterns/): `wshobson/agents`, Node.js and Express backend architecture, middleware, and error handling patterns
- [better-auth-best-practices](.agents/skills/better-auth-best-practices/): `better-auth/skills`, Better Auth server, MongoDB adapter, and JWT plugin patterns
- [tailwind-design-system](.agents/skills/tailwind-design-system/): `wshobson/agents`, Tailwind CSS v4 design tokens and component patterns
- [typescript-advanced-types](.agents/skills/typescript-advanced-types/): `wshobson/agents`, TypeScript strict typing and inference patterns
- [vercel-react-best-practices](.agents/skills/vercel-react-best-practices/): `vercel-labs/agent-skills`, Next.js App Router and React performance patterns

## Context files

<!-- Nested AGENTS.md files are listed here as they are created -->

_Drafted by /audit from the repo, worth a quick human pass. Edit freely: once a line stops matching this draft, later runs treat it as curated and will flag rather than overwrite it._
