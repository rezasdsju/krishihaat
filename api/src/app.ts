import cors from "cors";
import express, { type Express } from "express";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";

export function createApp(clientOrigin: string): Express {
  const app = express();

  app.use(
    cors({
      origin: clientOrigin,
    }),
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "KrishiHaat API is healthy",
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
