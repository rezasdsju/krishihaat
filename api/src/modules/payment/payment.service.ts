import {
  validateSslCommerzPayment,
  type SslCommerzValidationResponse,
} from "../../utils/sslCommerz.js";
import { BatchModel } from "../batch/batch.model.js";
import { OrderModel } from "../order/order.model.js";
import { PaymentModel } from "./payment.model.js";
import type { PaymentSuccessCallbackInput } from "./payment.validation.js";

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
