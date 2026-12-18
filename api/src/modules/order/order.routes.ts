import { Router } from "express";
import { verifyToken, verifyUser } from "../../middlewares/auth.js";
import { createOrder, getMyOrders } from "./order.controller.js";

const router = Router();

router.get("/my", verifyToken, verifyUser, getMyOrders);
router.post("/", verifyToken, verifyUser, createOrder);

export default router;
