import type { NextFunction, Request, Response } from "express";
import { getAuth } from "../lib/auth.js";
import { AppError, asyncHandler } from "../utils/errors.js";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/**
 * Verifies the `Authorization: Bearer <token>` JWT using Better Auth's JWT plugin
 * and attaches `req.user` on success. Responds with 401 on missing/invalid/expired tokens.
 */
export const requireAuth = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(401, "UNAUTHORIZED", "Missing or malformed Authorization header");
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      throw new AppError(401, "UNAUTHORIZED", "Bearer token is empty");
    }

    let payload: Record<string, unknown> | null = null;
    try {
      const result = await getAuth().api.verifyJWT({
        body: { token },
      });
      payload = (result?.payload as Record<string, unknown> | null) ?? null;
    } catch {
      throw new AppError(401, "UNAUTHORIZED", "Invalid or expired token");
    }

    if (!payload) {
      throw new AppError(401, "UNAUTHORIZED", "Invalid or expired token");
    }

    const id = typeof payload.id === "string" ? payload.id : typeof payload.sub === "string" ? payload.sub : "";
    const email = typeof payload.email === "string" ? payload.email : "";
    const name = typeof payload.name === "string" ? payload.name : "";

    if (!id) {
      throw new AppError(401, "UNAUTHORIZED", "Token payload missing user identifier");
    }

    req.user = { id, email, name };
    next();
  }
);
