import type { RequestHandler } from "express";
import {
  createCrop as createCropService,
  listActiveCrops,
} from "./crop.service.js";
import { createCropSchema } from "./crop.validation.js";

export const getActiveCrops: RequestHandler = async (_req, res) => {
  const crops = await listActiveCrops();

  res.status(200).json({
    success: true,
    data: crops,
  });
};

export const createCrop: RequestHandler = async (req, res) => {
  const result = createCropSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid crop data",
      errors: result.error.issues,
    });
    return;
  }

  const crop = await createCropService(result.data);

  res.status(201).json({
    success: true,
    data: crop,
  });
};