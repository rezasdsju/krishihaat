import { Router } from "express";
import { requireVerifiedOperator, verifyToken } from "../../middlewares/auth.js";
import {
  createBatch,
  getBatchById,
  listBatches,
  updateBatch,
} from "./batch.controller.js";

const router = Router();

router.get("/", listBatches);
router.get("/:id", getBatchById);
router.patch("/:id", verifyToken, requireVerifiedOperator, updateBatch);
router.post("/", verifyToken, requireVerifiedOperator, createBatch);

export default router;