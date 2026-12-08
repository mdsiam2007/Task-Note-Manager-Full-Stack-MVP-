import { Router } from "express";
import { login, me, register } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { loginSchema, registerSchema } from "../schemas/auth.schema.js";

const authRouter = Router();

authRouter.post("/register", validate(registerSchema, "body"), register);
authRouter.post("/login", validate(loginSchema, "body"), login);
authRouter.get("/me", requireAuth, me);

export { authRouter };
