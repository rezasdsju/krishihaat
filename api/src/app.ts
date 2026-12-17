import cors from "cors";
import express, { type Express } from "express";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import { verifyToken, verifyUser, verifyOperator, verifyAdmin } from "./middlewares/auth.js";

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

    app.get("/api/auth/me", verifyToken, (req, res) => {
      res.status(200).json({
        success: true,
        data: req.user,
      });
    });

    app.get("/api/auth/user-only", verifyToken, verifyUser, (_req, res) => {
      res.status(200).json({ success: true, message: "Buyer access granted" });
    });

    app.get("/api/auth/operator-only", verifyToken, verifyOperator, (_req, res) => {
      res.status(200).json({ success: true, message: "Operator access granted" });
    });

    app.get("/api/auth/admin-only", verifyToken, verifyAdmin, (_req, res) => {
      res.status(200).json({ success: true, message: "Admin access granted" });
    });
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const vercelApp = createApp(
  process.env.CLIENT_ORIGIN ?? "http://localhost:3000",
);

export default vercelApp;