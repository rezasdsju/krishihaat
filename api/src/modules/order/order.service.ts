import dns from "node:dns";

async function debugSslDns() {
  const host = "sandbox.sslcommerz.com";
  try {
    const a = await dns.promises.lookup(host, { all: true });
    console.log("LOOKUP (default):", JSON.stringify(a));
  } catch (e: any) {
    console.log("LOOKUP (default) ERROR:", e.message);
  }
  try {
    const r = new dns.promises.Resolver();
    r.setServers(["8.8.8.8", "8.8.4.4"]);
    const b = await r.resolve4(host);
    console.log("RESOLVE4 (Google):", JSON.stringify(b));
  } catch (e: any) {
    console.log("RESOLVE4 (Google) ERROR:", e.message);
  }
}
import { randomBytes } from "node:crypto";
import { initSslCommerzPayment } from "../../utils/sslCommerz.js";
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
    await debugSslDns();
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
  } catch (error) {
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

    console.error("SSLCommerz initialization failed:", error);
    return { status: "gateway_error" as const };
  }
}

export function listBuyerOrders(buyerEmail: string) {
  return OrderModel.find({ buyerEmail })
    .sort({ createdAt: -1, _id: -1 })
    .lean();
}
