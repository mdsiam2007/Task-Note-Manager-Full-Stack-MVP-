import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";

type ValidationTarget = "body" | "query" | "params";

/**
 * Express middleware that validates req[target] with a Zod schema and replaces
 * it with the parsed/sanitized value (note: Express 5 req.query is a getter,
 * so validated query/params are stored on res.locals.validated as well).
 */
export function validate<T>(schema: ZodSchema<T>, target: ValidationTarget = "body") {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      next(result.error);
      return;
    }

    if (target === "body") {
      req.body = result.data;
    } else {
      res.locals.validated = {
        ...(res.locals.validated as Record<string, unknown> | undefined),
        [target]: result.data,
      };
    }

    next();
  };
}
