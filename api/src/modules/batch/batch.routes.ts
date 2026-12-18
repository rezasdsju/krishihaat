import { Router } from "express";
import { requireVerifiedOperator, verifyToken } from "../../middlewares/auth.js";
import {
  createBatch,
  getBatchById,
  listBatches,
} from "./batch.controller.js";

const router = Router();

router.get("/", listBatches);
router.get("/:id", getBatchById);
router.post("/", verifyToken, requireVerifiedOperator, createBatch);

export default router;