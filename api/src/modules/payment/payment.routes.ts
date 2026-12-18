import { Router } from "express";
import {
  paymentCancelCallback,
  paymentFailCallback,
  paymentSuccessCallback,
} from "./payment.controller.js";

const router = Router();

router.post("/success", paymentSuccessCallback);
router.post("/fail", paymentFailCallback);
router.post("/cancel", paymentCancelCallback);

export default router;
