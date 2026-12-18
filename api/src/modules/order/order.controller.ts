import type { RequestHandler } from "express";
import {
  createOrder as createOrderService,
  listBuyerOrders as listBuyerOrdersService,
} from "./order.service.js";
import { createOrderSchema } from "./order.validation.js";

export const createOrder: RequestHandler = async (req, res) => {
  const result = createOrderSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid order data",
      errors: result.error.issues,
    });
    return;
  }

  const buyer = req.user;

  if (!buyer) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const host = req.get("host") ?? "localhost:5000";
  const callbackBaseUrl = `${req.protocol}://${host}`;

  const orderResult = await createOrderService(
    result.data,
    { name: buyer.name, email: buyer.email },
    callbackBaseUrl,
  );

  if (orderResult.status === "batch_not_found") {
    res.status(404).json({
      success: false,
      message: "Batch not found",
    });
    return;
  }

  if (orderResult.status === "batch_not_open") {
    res.status(409).json({
      success: false,
      message: "Batch is not open for orders",
    });
    return;
  }

  if (orderResult.status === "harvest_passed") {
    res.status(409).json({
      success: false,
      message: "Harvest date has passed; this batch cannot be ordered",
    });
    return;
  }

  if (orderResult.status === "sold_out") {
    res.status(409).json({
      success: false,
      message: "Batch is sold out",
    });
    return;
  }

  if (orderResult.status === "below_min_order") {
    res.status(400).json({
      success: false,
      message: `Minimum order quantity is ${orderResult.minOrderKg} kg`,
    });
    return;
  }

  if (orderResult.status === "insufficient_stock") {
    res.status(409).json({
      success: false,
      message: `Only ${orderResult.availableKg} kg is available`,
    });
    return;
  }

  if (orderResult.status === "gateway_error") {
    res.status(502).json({
      success: false,
      message: "Payment could not be initialized. Please try again.",
    });
    return;
  }

  res.status(201).json({
    success: true,
    data: {
      order: orderResult.order,
      gatewayUrl: orderResult.gatewayUrl,
    },
  });
};

export const getMyOrders: RequestHandler = async (req, res) => {
  const buyer = req.user;

  if (!buyer) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const orders = await listBuyerOrdersService(buyer.email);

  res.status(200).json({
    success: true,
    orders,
  });
};
