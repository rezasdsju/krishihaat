import type { RequestHandler, Response } from "express";
import { getServerEnv } from "../../config/env.js";
import {
  handlePaymentFailure,
  handlePaymentSuccess,
  handleStripeCheckoutSuccess,
  listBuyerPayments as listBuyerPaymentsService,
} from "./payment.service.js";
import {
  paymentFailureCallbackSchema,
  paymentSuccessCallbackSchema,
} from "./payment.validation.js";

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

type PaymentResult =
  | { status: "order_not_found" }
  | {
      status: "confirmed" | "refund_pending" | "failed" | "cancelled";
      tranId: string;
    };

function redirectByPaymentResult(
  res: Response,
  clientOrigin: string,
  result: PaymentResult,
  fallbackPage: "fail" | "cancel",
) {
  if (result.status === "order_not_found") {
    res.redirect(
      302,
      `${clientOrigin}/payment/${fallbackPage}?reason=order_not_found`,
    );
    return;
  }

  const tranId = encodeURIComponent(result.tranId);

  if (result.status === "confirmed") {
    res.redirect(302, `${clientOrigin}/payment/success?tranId=${tranId}`);
    return;
  }

  if (result.status === "refund_pending") {
    res.redirect(
      302,
      `${clientOrigin}/payment/success?tranId=${tranId}&status=refund_pending`,
    );
    return;
  }

  if (result.status === "failed") {
    res.redirect(302, `${clientOrigin}/payment/fail?tranId=${tranId}`);
    return;
  }

  res.redirect(302, `${clientOrigin}/payment/cancel?tranId=${tranId}`);
}

export const paymentFailCallback: RequestHandler = async (req, res) => {
  const clientOrigin = getServerEnv().clientOrigin.replace(/\/+$/, "");
  const result = paymentFailureCallbackSchema.safeParse(req.body);

  if (!result.success) {
    res.redirect(302, `${clientOrigin}/payment/fail?reason=invalid_callback`);
    return;
  }

  const paymentResult = await handlePaymentFailure(result.data, "FAILED");
  redirectByPaymentResult(res, clientOrigin, paymentResult, "fail");
};

export const paymentCancelCallback: RequestHandler = async (req, res) => {
  const clientOrigin = getServerEnv().clientOrigin.replace(/\/+$/, "");
  const result = paymentFailureCallbackSchema.safeParse(req.body);

  if (!result.success) {
    res.redirect(302, `${clientOrigin}/payment/cancel?reason=invalid_callback`);
    return;
  }

  const paymentResult = await handlePaymentFailure(result.data, "CANCELLED");
  redirectByPaymentResult(res, clientOrigin, paymentResult, "cancel");
};

export const stripeSuccessCallback: RequestHandler = async (req, res) => {
  const clientOrigin = getServerEnv().clientOrigin.replace(/\/+$/, "");
  const sessionId =
    typeof req.query.session_id === "string" ? req.query.session_id.trim() : "";

  if (!sessionId) {
    res.redirect(302, `${clientOrigin}/payment/fail?reason=invalid_callback`);
    return;
  }

  const paymentResult = await handleStripeCheckoutSuccess(sessionId);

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

  const tranIdParam =
    "tranId" in paymentResult && paymentResult.tranId
      ? `&tranId=${encodeURIComponent(paymentResult.tranId)}`
      : "";
  res.redirect(
    302,
    `${clientOrigin}/payment/fail?reason=${encodeURIComponent(paymentResult.status)}${tranIdParam}`,
  );
};

export const stripeCancelCallback: RequestHandler = async (req, res) => {
  const clientOrigin = getServerEnv().clientOrigin.replace(/\/+$/, "");
  const tranId =
    typeof req.query.tranId === "string" ? req.query.tranId.trim() : "";

  if (!tranId) {
    res.redirect(302, `${clientOrigin}/payment/cancel?reason=invalid_callback`);
    return;
  }

  const paymentResult = await handlePaymentFailure({ tran_id: tranId }, "CANCELLED");
  redirectByPaymentResult(res, clientOrigin, paymentResult, "cancel");
};

export const getMyPayments: RequestHandler = async (req, res) => {
  const buyer = req.user;

  if (!buyer) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const payments = await listBuyerPaymentsService(buyer.email);

  res.status(200).json({
    success: true,
    payments,
  });
};
