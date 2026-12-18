import {
  validateSslCommerzPayment,
  type SslCommerzValidationResponse,
} from "../../utils/sslCommerz.js";
import { BatchModel } from "../batch/batch.model.js";
import { OrderModel } from "../order/order.model.js";
import { PaymentModel } from "./payment.model.js";
import type {
  PaymentFailureCallbackInput,
  PaymentSuccessCallbackInput,
} from "./payment.validation.js";

export async function handlePaymentSuccess(
  input: PaymentSuccessCallbackInput,
) {
  const order = await OrderModel.findOne({ tranId: input.tran_id }).lean();

  if (!order) {
    return { status: "order_not_found" as const };
  }

  const existingValidPayment = await PaymentModel.findOne({
    tranId: order.tranId,
    status: "VALID",
  }).lean();

  if (existingValidPayment) {
    return {
      status:
        order.status === "cancelled" &&
        order.paymentStatus === "refund_pending"
          ? ("refund_pending" as const)
          : ("confirmed" as const),
      tranId: order.tranId,
    };
  }

  if (order.status !== "pending" || order.paymentStatus !== "unpaid") {
    return { status: "order_not_pending" as const };
  }

  let validation: SslCommerzValidationResponse;

  try {
    validation = await validateSslCommerzPayment(input.val_id);
  } catch (error) {
    console.error("SSLCommerz validation request failed:", error);
    return { status: "validation_unavailable" as const };
  }

  const validatedAmount = Number(validation.amount);
  const expectedAmount = Math.round(order.totalAmount * 100);
  const actualAmount = Math.round(validatedAmount * 100);

  const isValid =
    validation.status === "VALID" &&
    validation.tran_id === order.tranId &&
    validation.currency === "BDT" &&
    Number.isFinite(validatedAmount) &&
    actualAmount === expectedAmount;

  if (!isValid) {
    await OrderModel.updateOne(
      { _id: order._id, status: "pending", paymentStatus: "unpaid" },
      { $set: { status: "failed" } },
    );

    return { status: "validation_failed" as const };
  }

  const claimedOrder = await OrderModel.findOneAndUpdate(
    { _id: order._id, status: "pending", paymentStatus: "unpaid" },
    { $set: { status: "confirmed", paymentStatus: "paid" } },
    { returnDocument: "after" },
  ).lean();

  if (!claimedOrder) {
    const currentOrder = await OrderModel.findById(order._id).lean();
    const paymentExists = await PaymentModel.exists({
      tranId: order.tranId,
      status: "VALID",
    });

    if (paymentExists && currentOrder) {
      return {
        status:
          currentOrder.status === "cancelled" &&
          currentOrder.paymentStatus === "refund_pending"
            ? ("refund_pending" as const)
            : ("confirmed" as const),
        tranId: order.tranId,
      };
    }

    return { status: "order_not_pending" as const };
  }

  const updatedBatch = await BatchModel.findOneAndUpdate(
    {
      _id: order.batchId,
      status: "open",
      availableKg: { $gte: order.quantityKg },
    },
    { $inc: { availableKg: -order.quantityKg } },
    { returnDocument: "after" },
  ).lean();

  const finalOrderState = updatedBatch
    ? { status: "confirmed" as const, paymentStatus: "paid" as const }
    : { status: "cancelled" as const, paymentStatus: "refund_pending" as const };

  await OrderModel.updateOne({ _id: order._id }, { $set: finalOrderState });

  await PaymentModel.create({
    orderId: order._id,
    batchId: order.batchId,
    tranId: order.tranId,
    valId: input.val_id,
    amount: order.totalAmount,
    currency: "BDT",
    status: "VALID",
    cardType: validation.card_type?.trim() ?? "",
    buyerEmail: order.buyerEmail,
    operatorEmail: order.operatorEmail,
    cropName: order.cropName,
  });

  return updatedBatch
    ? { status: "confirmed" as const, tranId: order.tranId }
    : { status: "refund_pending" as const, tranId: order.tranId };
}

type PaymentRecordStatus = "VALID" | "FAILED" | "CANCELLED";

interface OrderIdentity {
  status: string;
  paymentStatus: string;
  tranId: string;
}

function resolveExistingPayment(
  order: OrderIdentity,
  paymentStatus: PaymentRecordStatus,
) {
  if (paymentStatus === "VALID") {
    return order.status === "cancelled" &&
      order.paymentStatus === "refund_pending"
      ? { status: "refund_pending" as const, tranId: order.tranId }
      : { status: "confirmed" as const, tranId: order.tranId };
  }

  return paymentStatus === "FAILED"
    ? { status: "failed" as const, tranId: order.tranId }
    : { status: "cancelled" as const, tranId: order.tranId };
}

function resolveFinalizedOrder(order: OrderIdentity) {
  if (
    order.status === "confirmed" ||
    order.status === "dispatched" ||
    order.status === "delivered"
  ) {
    return { status: "confirmed" as const, tranId: order.tranId };
  }

  if (order.status === "cancelled") {
    return order.paymentStatus === "refund_pending"
      ? { status: "refund_pending" as const, tranId: order.tranId }
      : { status: "cancelled" as const, tranId: order.tranId };
  }

  return { status: "failed" as const, tranId: order.tranId };
}

export async function handlePaymentFailure(
  input: PaymentFailureCallbackInput,
  paymentStatus: "FAILED" | "CANCELLED",
) {
  const order = await OrderModel.findOne({ tranId: input.tran_id }).lean();

  if (!order) {
    return { status: "order_not_found" as const };
  }

  const existingPayment = await PaymentModel.findOne({
    tranId: order.tranId,
  }).lean();

  if (existingPayment) {
    return resolveExistingPayment(order, existingPayment.status);
  }

  if (order.status !== "pending" || order.paymentStatus !== "unpaid") {
    return resolveFinalizedOrder(order);
  }

  const claimedOrder = await OrderModel.findOneAndUpdate(
    { _id: order._id, status: "pending", paymentStatus: "unpaid" },
    { $set: { status: "failed" } },
    { returnDocument: "after" },
  ).lean();

  if (!claimedOrder) {
    const [currentOrder, currentPayment] = await Promise.all([
      OrderModel.findById(order._id).lean(),
      PaymentModel.findOne({ tranId: order.tranId }).lean(),
    ]);

    if (!currentOrder) {
      return { status: "order_not_found" as const };
    }

    if (currentPayment) {
      return resolveExistingPayment(currentOrder, currentPayment.status);
    }

    return resolveFinalizedOrder(currentOrder);
  }

  await PaymentModel.create({
    orderId: order._id,
    batchId: order.batchId,
    tranId: order.tranId,
    valId: "",
    amount: order.totalAmount,
    currency: "BDT",
    status: paymentStatus,
    cardType: input.card_type?.trim() ?? "",
    buyerEmail: order.buyerEmail,
    operatorEmail: order.operatorEmail,
    cropName: order.cropName,
  });

  return paymentStatus === "FAILED"
    ? { status: "failed" as const, tranId: order.tranId }
    : { status: "cancelled" as const, tranId: order.tranId };
}

export function listBuyerPayments(buyerEmail: string) {
  return PaymentModel.find({ buyerEmail })
    .sort({ createdAt: -1, _id: -1 })
    .lean();
}
