import type { RequestHandler } from "express";
import {
  createBatch as createBatchService,
  deleteBatch as deleteBatchService,
  getBatchById as getBatchByIdService,
  listBatchOrders as listBatchOrdersService,
  listBatches as listBatchesService,
  updateBatch as updateBatchService,
  updateBatchStatus as updateBatchStatusService,
} from "./batch.service.js";
import {
  batchIdSchema,
  batchStatusSchema,
  createBatchSchema,
  listBatchesQuerySchema,
  updateBatchSchema,
} from "./batch.validation.js";

export const getBatchById: RequestHandler = async (req, res) => {
  const idResult = batchIdSchema.safeParse(req.params.id);

  if (!idResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch ID",
    });
    return;
  }

  const batch = await getBatchByIdService(idResult.data);

  if (!batch) {
    res.status(404).json({
      success: false,
      message: "Batch not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: batch,
  });
};

export const listBatches: RequestHandler = async (req, res) => {
  const result = listBatchesQuerySchema.safeParse(req.query);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch filters",
      errors: result.error.issues,
    });
    return;
  }

  const data = await listBatchesService(result.data);

  res.status(200).json({
    success: true,
    batches: data.batches,
    total: data.total,
    page: data.page,
    totalPages: data.totalPages,
  });
};

export const createBatch: RequestHandler = async (req, res) => {
  const result = createBatchSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch data",
      errors: result.error.issues,
    });
    return;
  }

  const operator = req.user;

  if (!operator) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  if (
    operator.role !== "operator" ||
    !operator.isVerified ||
    !operator.farmName
  ) {
    res.status(403).json({
      success: false,
      message: "Verified operator profile is required",
    });
    return;
  }

  const batch = await createBatchService(result.data, {
    name: operator.name,
    email: operator.email,
    farmName: operator.farmName,
  });

  if (!batch) {
    res.status(404).json({
      success: false,
      message: "Active crop not found",
    });
    return;
  }

  res.status(201).json({
    success: true,
    data: batch,
  });
};

export const updateBatch: RequestHandler = async (req, res) => {
  const idResult = batchIdSchema.safeParse(req.params.id);

  if (!idResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch ID",
    });
    return;
  }

  const bodyResult = updateBatchSchema.safeParse(req.body);

  if (!bodyResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch data",
      errors: bodyResult.error.issues,
    });
    return;
  }

  const operator = req.user;

  if (!operator) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const result = await updateBatchService(
    idResult.data,
    operator.email,
    bodyResult.data,
  );

  if (result.status === "not_found") {
    res.status(404).json({
      success: false,
      message: "Batch not found",
    });
    return;
  }

  if (result.status === "not_open") {
    res.status(409).json({
      success: false,
      message: "Only open batches can be edited",
    });
    return;
  }

  if (result.status === "below_sold") {
    res.status(409).json({
      success: false,
      message: `Total quantity cannot be less than already sold quantity (${result.soldKg} kg)`,
    });
    return;
  }

  if (result.status === "invalid_min_order") {
    res.status(400).json({
      success: false,
      message: "Minimum order cannot exceed total batch quantity",
    });
    return;
  }

  if (result.status === "crop_not_found") {
    res.status(404).json({
      success: false,
      message: "Active crop not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: result.batch,
  });
};

export const deleteBatch: RequestHandler = async (req, res) => {
  const idResult = batchIdSchema.safeParse(req.params.id);

  if (!idResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch ID",
    });
    return;
  }

  const operator = req.user;

  if (!operator) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const result = await deleteBatchService(idResult.data, operator.email);

  if (result.status === "not_found") {
    res.status(404).json({
      success: false,
      message: "Batch not found",
    });
    return;
  }

  if (result.status === "has_orders") {
    res.status(409).json({
      success: false,
      message: "Batch has confirmed orders and cannot be deleted",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: result.batch,
  });
};

export const updateBatchStatus: RequestHandler = async (req, res) => {
  const idResult = batchIdSchema.safeParse(req.params.id);

  if (!idResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch ID",
    });
    return;
  }

  const bodyResult = batchStatusSchema.safeParse(req.body);

  if (!bodyResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch status",
      errors: bodyResult.error.issues,
    });
    return;
  }

  const operator = req.user;

  if (!operator) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const result = await updateBatchStatusService(
    idResult.data,
    operator.email,
    bodyResult.data.status,
  );

  if (result.status === "not_found") {
    res.status(404).json({
      success: false,
      message: "Batch not found",
    });
    return;
  }

  if (result.status === "invalid_transition") {
    res.status(409).json({
      success: false,
      message: `Cannot change batch status from ${result.currentStatus} to ${bodyResult.data.status}`,
    });
    return;
  }

  if (result.status === "conflict") {
    res.status(409).json({
      success: false,
      message: "Batch status changed, please refresh and try again",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: result.batch,
  });
};

export const listBatchOrders: RequestHandler = async (req, res) => {
  const idResult = batchIdSchema.safeParse(req.params.id);

  if (!idResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch ID",
    });
    return;
  }

  const operator = req.user;

  if (!operator) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const result = await listBatchOrdersService(idResult.data, operator.email);

  if (result.status === "not_found") {
    res.status(404).json({
      success: false,
      message: "Batch not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    orders: result.orders,
  });
};