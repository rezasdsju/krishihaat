import cors from "cors";
import express, { type Express } from "express";
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler.js";
import { ensureDatabaseConnection } from "./middlewares/ensureDatabaseConnection.js";
import healthRouter from "./modules/health/health.routes.js";
import authRouter from "./modules/auth/auth.routes.js";
import cropRouter from "./modules/crop/crop.routes.js";
import batchRouter from "./modules/batch/batch.routes.js";
import orderRouter from "./modules/order/order.routes.js";
import paymentRouter from "./modules/payment/payment.routes.js";
import paymentsRouter from "./modules/payment/payments.routes.js";
import aiRouter from "./modules/ai/ai.routes.js";
import userRouter from "./modules/user/user.routes.js";
import adminRouter from "./modules/admin/admin.routes.js";
import operatorRouter from "./modules/operator/operator.routes.js";
export function createApp(clientOrigin: string): Express {
  const app = express();
  app.set("trust proxy", 1);

  app.use(
    cors({
      origin: clientOrigin,
    }),
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get("/", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "KrishiHaat API",
      health: "/health",
    });
  });
  app.use("/health", healthRouter);
  app.use("/api", ensureDatabaseConnection);
  app.use("/api/auth", authRouter);
  app.use("/api/crops", cropRouter);
  app.use("/api/batches", batchRouter);
  app.use("/api/orders", orderRouter);
  app.use("/api/payment", paymentRouter);
  app.use("/api/payments", paymentsRouter);
  app.use("/api/ai", aiRouter);
  app.use("/api/users", userRouter);
  app.use("/api/operator", operatorRouter);
  app.use("/api/admin", adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const vercelApp = createApp(
  process.env.CLIENT_ORIGIN ?? "http://localhost:3000",
);

export default vercelApp;
