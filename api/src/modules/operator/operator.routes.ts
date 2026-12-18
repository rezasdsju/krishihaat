import { Router } from "express";
import { verifyOperator, verifyToken } from "../../middlewares/auth.js";
import { getOperatorStats } from "./operator.controller.js";

const router = Router();

router.get("/stats", verifyToken, verifyOperator, getOperatorStats);

export default router;
