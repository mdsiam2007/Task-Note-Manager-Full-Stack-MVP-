# 0004. User Authentication & Protected Access

**Date**: 2026-12-08
**Status**: Approved

## Summary

Configures **Better Auth** with the **MongoDB adapter** (`mongodbAdapter`) and the **JWT plugin** (`jwt()`), wrapped behind clean REST endpoints (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`) and an Express JWT verification middleware (`requireAuth`).

## Architecture

### Better Auth Configuration (`backend/src/lib/auth.ts`)
- **Database**: `mongodbAdapter(db, { client })` sharing the native `MongoClient` / `Db` from the singleton Mongoose connection.
- **Email & Password**: `emailAndPassword: { enabled: true, minPasswordLength: 8, maxPasswordLength: 128 }` (Better Auth handles secure scrypt password hashing).
- **JWT Plugin**: `jwt()` from `better-auth/plugins/jwt`, providing asymmetric EdDSA/RSA signing, JWKS endpoint, and `auth.api.getToken` / `auth.api.verifyJWT`.
- **Trusted Origins**: Configured from `env.FRONTEND_URL`.

### Auth Endpoints (`backend/src/routes/auth.routes.ts`)
Rate-limited with `express-rate-limit` (e.g., 30 requests per 15 minutes per IP in production; bypassed or relaxed in test env).

1. `POST /api/auth/register`
   - Validates `{ name, email, password }` via Zod.
   - Calls `auth.api.signUpEmail({ body: { name, email, password }, asResponse: true })` (or internal API + headers) to create the user and session.
   - Obtains a signed JWT via `auth.api.getToken({ headers })` using the session cookie/token from sign-up.
   - Returns `201 { token, user: { id, name, email } }`. Maps duplicate email errors to `409 Conflict`.

2. `POST /api/auth/login`
   - Validates `{ email, password }` via Zod.
   - Calls `auth.api.signInEmail({ body: { email, password }, asResponse: true })`.
   - Obtains a signed JWT via `auth.api.getToken({ headers })`.
   - Returns `200 { token, user: { id, name, email } }`. Maps invalid credentials to `401 Unauthorized`.

3. `GET /api/auth/me`
   - Protected by `requireAuth`.
   - Returns `200 { user: req.user }`.

### JWT Verification Middleware (`backend/src/middleware/auth.middleware.ts`)
- Extracts `Bearer <token>` from `Authorization` header.
- Verifies the JWT using Better Auth's `auth.api.verifyJWT({ body: { token } })` (or JWKS via `jose` if needed).
- Attaches `req.user = { id, email, name }` on success.
- Returns `401 Unauthorized` (`UNAUTHORIZED`) if header is missing, malformed, or token is invalid/expired.

### Ownership Enforcement
All `/api/tasks` handlers query/mutate with `{ _id: id, userId: req.user.id }` so users can never read, update, or delete another user's tasks.
