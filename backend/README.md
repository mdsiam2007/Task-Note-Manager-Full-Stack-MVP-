# TaskFlow Backend API

Express 5 + TypeScript + Mongoose 9 + Better Auth (MongoDB Adapter & JWT Plugin) + Zod REST API for the **TaskFlow** Full-Stack Task & Note Manager.

## Tech Stack
- **Runtime & Language:** Node.js (v18+), TypeScript (strict mode), `tsx`, `tsc`
- **Framework:** Express 5
- **Database:** MongoDB + Mongoose 9
- **Authentication:** Better Auth (`mongodbAdapter` + `jwt()` plugin) exposed via `/api/auth/register`, `/api/auth/login`, and `/api/auth/me`, verified with `jose` + JWKS middleware
- **Validation & Security:** Zod, `helmet`, `cors`, `express-rate-limit`, `100kb` JSON body limit
- **AI (Optional):** Groq Chat Completions (`POST /api/tasks/ai-suggest`)
- **Testing:** Vitest + Supertest

## Environment Variables
Copy `.env.example` to `.env`:
```env
PORT=7000
NODE_ENV=development
MONGODBURL=mongodb+srv://<username>:<password>@cluster.mongodb.net/<database_name>?retryWrites=true&w=majority
FRONTEND_URL=http://localhost:3000
BETTER_AUTH_SECRET=<32-byte-random-hex>
BETTER_AUTH_URL=http://localhost:7000
GROQ_API_KEY=
```

## Scripts
```bash
npm install
npm run dev      # Start dev server with tsx watch (port 7000)
npm run build    # Compile TypeScript to dist/
npm start        # Run compiled production server (node dist/index.js)
npm test         # Run Vitest unit & integration/security tests
```

## API Endpoints
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register user & return JWT + user |
| `POST` | `/api/auth/login` | Public | Login user & return JWT + user |
| `GET` | `/api/auth/me` | Bearer JWT | Get current authenticated user |
| `GET` | `/api/tasks` | Bearer JWT | List logged-in user's tasks (`?search=`, `?status=`, `?priority=`) |
| `POST` | `/api/tasks` | Bearer JWT | Create a task for the logged-in user |
| `POST` | `/api/tasks/ai-suggest` | Bearer JWT | Generate description & priority suggestion via Groq |
| `PUT` | `/api/tasks/:id` | Bearer JWT | Update an owned task |
| `DELETE` | `/api/tasks/:id` | Bearer JWT | Delete an owned task |
