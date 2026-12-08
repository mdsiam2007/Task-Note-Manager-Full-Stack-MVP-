import cors from "cors";
import express, { type Express } from "express";
import rateLimitModule from "express-rate-limit";
import helmetModule from "helmet";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { authRouter } from "./routes/auth.routes.js";
import { taskRouter } from "./routes/task.routes.js";
import { AppError } from "./utils/errors.js";

export function createApp(): Express {
  const app = express();
  const helmet =
    (helmetModule as unknown as { default?: typeof helmetModule }).default ??
    helmetModule;
  const rateLimit =
    (rateLimitModule as unknown as { default?: typeof rateLimitModule })
      .default ?? rateLimitModule;

  app.use((helmet as unknown as () => express.RequestHandler)());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "100kb" }));

  const authRateLimiter = (
    rateLimit as unknown as (opts: Record<string, unknown>) => express.RequestHandler
  )({
    windowMs: 15 * 60 * 1000,
    max: env.NODE_ENV === "test" ? 1000 : 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      error: {
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many authentication requests, please try again later",
      },
    },
  });

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  app.use("/api/auth", authRateLimiter, authRouter);
  app.use("/api/tasks", taskRouter);

  app.use((_req, _res, next) => {
    next(new AppError(404, "NOT_FOUND", "Route not found"));
  });

  app.use(errorHandler);

  return app;
}
