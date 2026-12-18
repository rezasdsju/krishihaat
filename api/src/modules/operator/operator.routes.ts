import { Router } from "express";
import { verifyOperator, verifyToken } from "../../middlewares/auth.js";
import { getOperatorBatches, getOperatorStats } from "./operator.controller.js";

const router = Router();

router.get("/stats", verifyToken, verifyOperator, getOperatorStats);
router.get("/batches", verifyToken, verifyOperator, getOperatorBatches);

export default router;
