import type { IncomingMessage, ServerResponse } from "node:http";
import { createApp } from "../src/app.js";
import { dbConnect } from "../src/db/index.js";

const app = createApp();

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  await dbConnect();
  return app(req as Parameters<typeof app>[0], res as Parameters<typeof app>[1]);
}
