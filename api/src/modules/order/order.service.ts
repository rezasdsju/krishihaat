import { randomBytes } from "node:crypto";
import { initSslCommerzPayment } from "../../utils/sslCommerz.js";
import { createStripeCheckoutSession } from "../../utils/stripe.js";
import { BatchModel } from "../batch/batch.model.js";
import { PaymentModel } from "../payment/payment.model.js";
import { OrderModel } from "./order.model.js";
import type { CreateOrderInput } from "./order.validation.js";

export interface OrderBuyerContext {
  name: string;
  email: string;
}

export async function createOrder(
  input: CreateOrderInput,
  buyer: OrderBuyerContext,
  callbackBaseUrl: string,
) {
  const batch = await BatchModel.findById(input.batchId).lean();

  if (!batch) {
    return { status: "batch_not_found" as const };
  }

  if (batch.status !== "open") {
    return { status: "batch_not_open" as const };
  }

  if (batch.harvestDate.getTime() <= Date.now()) {
    return { status: "harvest_passed" as const };
  }

  if (batch.availableKg <= 0) {
    return { status: "sold_out" as const };
  }

  if (input.quantityKg < batch.minOrderKg) {
    return {
      status: "below_min_order" as const,
      minOrderKg: batch.minOrderKg,
    };
  }

  if (input.quantityKg > batch.availableKg) {
    return {
      status: "insufficient_stock" as const,
      availableKg: batch.availableKg,
    };
  }

  const totalAmount =
    Math.round(
      (input.quantityKg * batch.pricePerKg + batch.deliveryCharge) * 100,
    ) / 100;
  const tranId = `KH-${Date.now()}-${randomBytes(4).toString("hex")}`;

  const order = await OrderModel.create({
    batchId: batch._id,
    batchTitle: batch.title,
    cropName: batch.cropName,
    image: batch.image,
    harvestDate: batch.harvestDate,
    operatorEmail: batch.operatorEmail,
    farmName: batch.farmName,
    buyerName: buyer.name,
    buyerEmail: buyer.email,
    buyerPhone: input.buyerPhone,
    deliveryAddress: input.deliveryAddress,
    deliveryDistrict: input.deliveryDistrict,
    quantityKg: input.quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount,
    status: "pending",
    paymentStatus: "unpaid",
    tranId,
  });

  try {
    const gatewayUrl = await initSslCommerzPayment({
      totalAmount,
      tranId,
      successUrl: `${callbackBaseUrl}/api/payment/success`,
      failUrl: `${callbackBaseUrl}/api/payment/fail`,
      cancelUrl: `${callbackBaseUrl}/api/payment/cancel`,
      customerName: buyer.name,
      customerEmail: buyer.email,
      customerPhone: input.buyerPhone,
      customerAddress: input.deliveryAddress,
      customerCity: input.deliveryDistrict,
      productName: batch.title,
      productCategory: batch.category,
    });

    return { status: "created" as const, order, gatewayUrl };
  } catch (sslCommerzError) {
    console.error("SSLCommerz initialization failed:", sslCommerzError);

    try {
      const stripeSession = await createStripeCheckoutSession({
        totalAmount,
        tranId,
        orderId: String(order._id),
        successUrl: `${callbackBaseUrl}/api/payment/stripe/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${callbackBaseUrl}/api/payment/stripe/cancel?tranId=${encodeURIComponent(tranId)}`,
        customerEmail: buyer.email,
        productName: `${batch.title} (${input.quantityKg} kg)`,
      });

      return { status: "created" as const, order, gatewayUrl: stripeSession.url };
    } catch (stripeError) {
      console.error("Stripe fallback initialization failed:", stripeError);

      await Promise.allSettled([
        OrderModel.updateOne({ _id: order._id }, { $set: { status: "failed" } }),
        PaymentModel.create({
          orderId: order._id,
          batchId: batch._id,
          tranId,
          amount: totalAmount,
          status: "FAILED",
          buyerEmail: buyer.email,
          operatorEmail: batch.operatorEmail,
          cropName: batch.cropName,
        }),
      ]);

      return { status: "gateway_error" as const };
    }
  }
}

export function listBuyerOrders(buyerEmail: string) {
  return OrderModel.find({ buyerEmail })
    .sort({ createdAt: -1, _id: -1 })
    .lean();
}
