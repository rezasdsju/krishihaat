import { Router } from "express";
import { requireVerifiedOperator, verifyToken } from "../../middlewares/auth.js";
import { createBatch } from "./batch.controller.js";

const router = Router();

router.post("/", verifyToken, requireVerifiedOperator, createBatch);

export default router;