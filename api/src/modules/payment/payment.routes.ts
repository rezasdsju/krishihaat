import { Router } from "express";
import { paymentSuccessCallback } from "./payment.controller.js";

const router = Router();

router.post("/success", paymentSuccessCallback);

export default router;
