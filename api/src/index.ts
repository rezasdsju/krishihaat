import type { Request, Response } from "express";
import { createApp } from "../src/app.js";
import { connectDatabase } from "./config/database.js";
import { getServerEnv } from "./config/env.js";

const app = createApp(process.env.CLIENT_ORIGIN ?? "http://localhost:3000");

export default async function handler(req: Request, res: Response) {
  const env = getServerEnv();
  if (!env.mongoUri) {
    res.status(500).json({ message: "MONGODB_URI is not configured" });
    return;
  }
  try {
    await connectDatabase(env.mongoUri, env.mongoDbName);
  } catch {
    res.status(500).json({ message: "Database connection failed" });
    return;
  }
  app(req, res);
}