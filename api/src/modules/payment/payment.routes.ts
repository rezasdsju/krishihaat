import { Router } from "express";
import {
  paymentCancelCallback,
  paymentFailCallback,
  paymentSuccessCallback,
  stripeCancelCallback,
  stripeSuccessCallback,
} from "./payment.controller.js";

const router = Router();

router.post("/success", paymentSuccessCallback);
router.post("/fail", paymentFailCallback);
router.post("/cancel", paymentCancelCallback);
router.get("/stripe/success", stripeSuccessCallback);
router.get("/stripe/cancel", stripeCancelCallback);

export default router;
