import { Router } from "express";
import { requireVerifiedOperator, verifyToken } from "../../middlewares/auth.js";
import {
  createBatch,
  deleteBatch,
  getBatchById,
  listBatchOrders,
  listBatches,
  updateBatch,
  updateBatchStatus,
} from "./batch.controller.js";

const router = Router();

router.get("/", listBatches);
router.get("/:id/orders", verifyToken, requireVerifiedOperator, listBatchOrders);
router.get("/:id", getBatchById);
router.patch(
  "/:id/status",
  verifyToken,
  requireVerifiedOperator,
  updateBatchStatus,
);
router.patch("/:id", verifyToken, requireVerifiedOperator, updateBatch);
router.delete("/:id", verifyToken, requireVerifiedOperator, deleteBatch);
router.post("/", verifyToken, requireVerifiedOperator, createBatch);

export default router;