import { Router } from "express";
import {
  aiSuggestTask,
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "../controllers/task.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  aiSuggestSchema,
  createTaskSchema,
  objectIdParamSchema,
  taskQuerySchema,
  updateTaskSchema,
} from "../schemas/task.schema.js";

const taskRouter = Router();

taskRouter.use(requireAuth);

taskRouter.get("/", validate(taskQuerySchema, "query"), getTasks);
taskRouter.post("/", validate(createTaskSchema, "body"), createTask);
taskRouter.post("/ai-suggest", validate(aiSuggestSchema, "body"), aiSuggestTask);
taskRouter.put(
  "/:id",
  validate(objectIdParamSchema, "params"),
  validate(updateTaskSchema, "body"),
  updateTask
);
taskRouter.delete("/:id", validate(objectIdParamSchema, "params"), deleteTask);

export { taskRouter };
