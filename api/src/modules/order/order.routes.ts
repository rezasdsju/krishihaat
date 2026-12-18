import { Router } from "express";
import { verifyToken, verifyUser } from "../../middlewares/auth.js";
import { createOrder } from "./order.controller.js";

const router = Router();

router.post("/", verifyToken, verifyUser, createOrder);

export default router;
