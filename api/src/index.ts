import type { Request, Response } from "express";
import { createApp } from "../src/app.js";

const app = createApp(process.env.CLIENT_ORIGIN ?? "http://localhost:3000");

export default function handler(req: Request, res: Response) {
  app(req, res);
}