# TaskFlow Frontend

Next.js 16 (App Router, `src/` layout) + TypeScript + Tailwind CSS v4 + GSAP + FeralUI PullCord + Zod web application for the **TaskFlow** Task & Note Manager.

## Tech Stack
- **Framework:** Next.js 16 (App Router, TypeScript)
- **Styling & UI:** Tailwind CSS v4, Light/Dark theme toggle, custom Slate/Indigo UI primitives, Lightswind-inspired SVG task summary charts
- **Animations & Interactions:** GSAP (entrance, ring/counter, and bar animations with `prefers-reduced-motion` + `gsap.context()` cleanup), FeralUI `pullcord` physics theme switch
- **Validation & Icons:** Zod, `lucide-react`

## Features
- **Authentication (`/login`, `/register`):** Zod-validated forms, error/success feedback, persistent JWT session across refreshes (`GET /api/auth/me`), and **Quick Demo Login**.
- **Protected Dashboard (`/`):**
  - Personalized workspace hero & animated Task Summary Analytics (Completion Ring, Status Overview, Priority Breakdown).
  - Inline **Quick Task Add** bar + full **Create/Edit Task Modal** with optional **AI Suggest**.
  - Instant status toggle (`Pending` ↔ `Completed`), edit, delete, search bar, and status/priority filters.

## Environment Variables
Copy `.env.example` to `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:7000
```

## Scripts
```bash
npm install
npm run dev      # Start Next.js dev server (port 3000)
npm run lint     # Run ESLint
npm run build    # Production build
npm start        # Start production server
```
