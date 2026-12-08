import type { Request, Response } from "express";
import { getAuth } from "../lib/auth.js";
import type { LoginInput, RegisterInput } from "../schemas/auth.schema.js";
import { AppError, asyncHandler } from "../utils/errors.js";

function mapBetterAuthError(err: unknown, fallbackStatus: number, fallbackCode: string): AppError {
  if (err instanceof AppError) {
    return err;
  }
  const maybeStatus =
    typeof err === "object" && err !== null && "statusCode" in err
      ? Number((err as { statusCode: unknown }).statusCode)
      : fallbackStatus;
  const maybeMessage =
    typeof err === "object" && err !== null && "message" in err && typeof (err as { message: unknown }).message === "string"
      ? (err as { message: string }).message
      : "Authentication failed";

  const statusCode = Number.isFinite(maybeStatus) && maybeStatus >= 400 ? maybeStatus : fallbackStatus;
  if (statusCode === 409 || statusCode === 422 || maybeMessage.toLowerCase().includes("already exists")) {
    return new AppError(409, "USER_EXISTS", "An account with this email already exists");
  }
  if (statusCode === 401 || maybeMessage.toLowerCase().includes("invalid")) {
    return new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }
  return new AppError(statusCode, fallbackCode, maybeMessage);
}

async function issueJwtForUser(user: { id: string; name: string; email: string }): Promise<string> {
  const result = await getAuth().api.signJWT({
    body: {
      payload: {
        sub: user.id,
        id: user.id,
        email: user.email,
        name: user.name,
      },
    },
  });

  if (!result?.token) {
    throw new AppError(500, "TOKEN_ISSUE_FAILED", "Failed to issue authentication token");
  }

  return result.token;
}

/**
 * POST /api/auth/register
 * Registers a user via Better Auth emailAndPassword and returns a signed JWT + user profile.
 */
export const register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { name, email, password } = req.body as RegisterInput;
  const auth = getAuth();

  let signUpResult: Awaited<ReturnType<typeof auth.api.signUpEmail>>;
  try {
    signUpResult = await auth.api.signUpEmail({
      body: { name, email, password },
    });
  } catch (err: unknown) {
    throw mapBetterAuthError(err, 400, "REGISTRATION_FAILED");
  }

  if (!signUpResult?.user) {
    throw new AppError(400, "REGISTRATION_FAILED", "Unable to register user");
  }

  const user = {
    id: signUpResult.user.id,
    name: signUpResult.user.name,
    email: signUpResult.user.email,
  };

  const token = await issueJwtForUser(user);

  res.status(201).json({
    token,
    user,
  });
});

/**
 * POST /api/auth/login
 * Authenticates a user via Better Auth emailAndPassword and returns a signed JWT + user profile.
 */
export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body as LoginInput;
  const auth = getAuth();

  let signInResult: Awaited<ReturnType<typeof auth.api.signInEmail>>;
  try {
    signInResult = await auth.api.signInEmail({
      body: { email, password },
    });
  } catch (err: unknown) {
    throw mapBetterAuthError(err, 401, "INVALID_CREDENTIALS");
  }

  if (!signInResult?.user) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  const user = {
    id: signInResult.user.id,
    name: signInResult.user.name,
    email: signInResult.user.email,
  };

  const token = await issueJwtForUser(user);

  res.status(200).json({
    token,
    user,
  });
});

/**
 * GET /api/auth/me
 * Returns the authenticated user attached by `requireAuth`.
 */
export const me = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication required");
  }

  res.status(200).json({ user: req.user });
});
