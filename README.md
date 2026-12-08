# Task-Note-Manager-Full-Stack-MVP- (TaskFlow)

A responsive, full-stack **Task & Note Manager** built with **Next.js (App Router)**, **Tailwind CSS v4**, **GSAP**, **FeralUI PullCord**, **Node.js / Express 5**, **TypeScript**, **MongoDB / Mongoose**, **Zod**, and **Better Auth (MongoDB Adapter + JWT Plugin)**.

> **Dedicated App Documentation:**
> - [Backend README (`backend/README.md`)](backend/README.md)
> - [Frontend README (`frontend/README.md`)](frontend/README.md)

---

## Tech Stack

### Backend (`backend/`)
- **Runtime & Framework:** Node.js (v18+), Express 5, TypeScript (`tsx` + `tsc`)
- **Database:** MongoDB + Mongoose 9
- **Authentication:** Better Auth (`mongodbAdapter` + `jwt()` plugin) wrapped behind `POST /api/auth/register` and `POST /api/auth/login`, verified via JWT (`jose` + JWKS) middleware
- **Validation & Security:** Zod, `helmet`, `cors`, `express-rate-limit`
- **Testing:** Vitest + Supertest

### Frontend (`frontend/`)
- **Framework:** Next.js 16 (App Router, `src/` directory, TypeScript)
- **Styling & UI:** Tailwind CSS v4 (Light & Dark theme toggle), custom Slate/Indigo design primitives, Lightswind-inspired SVG summary charts
- **Animations & Validation:** GSAP (entrance & list animations respecting `prefers-reduced-motion`), Zod client-side form validation, `lucide-react`

---

## Project Structure

```text
.
├── backend/
│   ├── src/
│   │   ├── config/          # Zod-validated environment configuration
│   │   ├── controllers/     # Auth and Task route handlers
│   │   ├── db/              # Singleton Mongoose connection
│   │   ├── lib/             # Better Auth + JWT configuration
│   │   ├── middleware/      # JWT auth, Zod validation, centralized error handler
│   │   ├── models/          # Task Mongoose schema
│   │   ├── routes/          # /api/auth and /api/tasks routes
│   │   ├── schemas/         # Zod request schemas
│   │   ├── utils/           # AppError and asyncHandler
│   │   ├── app.ts           # Express app setup
│   │   └── index.ts         # Server entrypoint
│   ├── tests/               # Vitest unit & Supertest integration tests
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js App Router pages (/, /login, /register)
│   │   ├── components/      # Navbar, Dashboard charts, Task cards, Modals, UI primitives
│   │   ├── context/         # AuthContext (JWT persistence) & ThemeContext
│   │   ├── lib/             # API client, Zod validators, GSAP motion helpers
│   │   └── types/           # Shared TypeScript interfaces
│   ├── .env.example
│   └── package.json
└── docs/                    # Project scope and architecture specs
```

---

## Getting Started (Local Setup)

### 1. Prerequisites
- **Node.js** v18 or higher
- A **MongoDB** instance (MongoDB Atlas or local MongoDB)

### 2. Environment Variables

#### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```env
PORT=7000
NODE_ENV=development
MONGODBURL=mongodb+srv://<username>:<password>@cluster.mongodb.net/<database_name>?retryWrites=true&w=majority
FRONTEND_URL=http://localhost:3000
BETTER_AUTH_SECRET=<generate-a-32-byte-random-hex-secret>
BETTER_AUTH_URL=http://localhost:7000
```

#### Frontend (`frontend/.env.local`)
Copy `frontend/.env.example` to `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:7000
```

### 3. Install & Run

**Terminal 1 — Backend:**
```bash
cd backend
npm install
npm run dev
```
Backend runs at `http://localhost:7000` (health check: `GET /health`).

**Terminal 2 — Frontend:**
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:3000`.

---

## Testing & Verification

```bash
# Backend build & tests (16 unit + integration tests)
cd backend
npm run build
npm test

# Frontend typecheck, lint & production build
cd frontend
npx tsc --noEmit
npm run lint
npm run build
```

---

## REST API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register user & return JWT + user |
| `POST` | `/api/auth/login` | Public | Login user & return JWT + user |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `GET` | `/api/tasks` | Bearer JWT | Fetch logged-in user's tasks (`?search=`, `?status=`, `?priority=`) |
| `POST` | `/api/tasks` | Bearer JWT | Create a new task for the logged-in user |
| `PUT` | `/api/tasks/:id` | Bearer JWT | Update a task owned by the logged-in user |
| `DELETE` | `/api/tasks/:id` | Bearer JWT | Delete a task owned by the logged-in user |

---

## Deployment Guide

- **Backend (Render / Railway):**
  - Set Root Directory to `backend`.
  - Build Command: `npm install && npm run build`
  - Start Command: `npm start`
  - Set `MONGODBURL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (your deployed backend URL), and `FRONTEND_URL` (your deployed Vercel URL) in environment variables.
- **Frontend (Vercel):**
  - Set Root Directory to `frontend`.
  - Set `NEXT_PUBLIC_API_URL` to your deployed backend URL.
