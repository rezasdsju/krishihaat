import type { RequestHandler } from "express";
import {
  createBatch as createBatchService,
  getBatchById as getBatchByIdService,
  listBatches as listBatchesService,
} from "./batch.service.js";
import {
  batchIdSchema,
  createBatchSchema,
  listBatchesQuerySchema,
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