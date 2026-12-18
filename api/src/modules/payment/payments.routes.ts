import { Router } from "express";
import { verifyToken, verifyUser } from "../../middlewares/auth.js";
import { getMyPayments } from "./payment.controller.js";

const router = Router();

router.get("/my", verifyToken, verifyUser, getMyPayments);

export default router;
