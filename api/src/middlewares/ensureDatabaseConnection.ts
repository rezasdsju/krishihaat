import type { NextFunction, Request, Response } from "express";
import { connectDatabase } from "../config/database.js";
import { getServerEnv } from "../config/env.js";

export async function ensureDatabaseConnection(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const env = getServerEnv();

  if (!env.mongoUri) {
    res.status(500).json({
      success: false,
      message: "MONGODB_URI is not configured",
    });
    return;
  }

  try {
    await connectDatabase(env.mongoUri, env.mongoDbName);
    next();
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
}
