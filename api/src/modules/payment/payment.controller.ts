import type { RequestHandler } from "express";
import { getServerEnv } from "../../config/env.js";
import { handlePaymentSuccess } from "./payment.service.js";
import { paymentSuccessCallbackSchema } from "./payment.validation.js";

export const paymentSuccessCallback: RequestHandler = async (req, res) => {
  const clientOrigin = getServerEnv().clientOrigin.replace(/\/+$/, "");

  const result = paymentSuccessCallbackSchema.safeParse(req.body);

  if (!result.success) {
    res.redirect(302, `${clientOrigin}/payment/fail?reason=invalid_callback`);
    return;
  }

  const paymentResult = await handlePaymentSuccess(result.data);

  if (paymentResult.status === "confirmed") {
    res.redirect(
      302,
      `${clientOrigin}/payment/success?tranId=${encodeURIComponent(paymentResult.tranId)}`,
    );
    return;
  }

  if (paymentResult.status === "refund_pending") {
    res.redirect(
      302,
      `${clientOrigin}/payment/success?tranId=${encodeURIComponent(paymentResult.tranId)}&status=refund_pending`,
    );
    return;
  }

  res.redirect(
    302,
    `${clientOrigin}/payment/fail?reason=${encodeURIComponent(paymentResult.status)}`,
  );
};
