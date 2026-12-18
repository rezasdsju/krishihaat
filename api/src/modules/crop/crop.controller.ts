import type { RequestHandler } from "express";
import {
  createCrop as createCropService,
  deleteCrop as deleteCropService,
  listActiveCrops,
  listAllCrops,
  updateCrop as updateCropService,
  updateCropStatus as updateCropStatusService,
} from "./crop.service.js";
import {
  createCropSchema,
  cropStatusSchema,
  cropIdSchema,
  updateCropSchema,
} from "./crop.validation.js";
export const getActiveCrops: RequestHandler = async (_req, res) => {
  const crops = await listActiveCrops();

  res.status(200).json({
    success: true,
    data: crops,
  });
};

export const getAllCrops: RequestHandler = async (_req, res) => {
  const crops = await listAllCrops();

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

export const updateCrop: RequestHandler = async (req, res) => {
  const idResult = cropIdSchema.safeParse(req.params.id);
  const bodyResult = updateCropSchema.safeParse(req.body);

  if (!idResult.success || !bodyResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid crop ID or update data",
    });
    return;
  }

  const crop = await updateCropService(idResult.data, bodyResult.data);

  if (!crop) {
    res.status(404).json({
      success: false,
      message: "Crop not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: crop,
  });
};

export const updateCropStatus: RequestHandler = async (req, res) => {
  const idResult = cropIdSchema.safeParse(req.params.id);
  const bodyResult = cropStatusSchema.safeParse(req.body);

  if (!idResult.success || !bodyResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid crop ID or status",
    });
    return;
  }

  const crop = await updateCropStatusService(idResult.data, bodyResult.data);

  if (!crop) {
    res.status(404).json({
      success: false,
      message: "Crop not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: crop,
  });
};

export const deleteCrop: RequestHandler = async (req, res) => {
  const idResult = cropIdSchema.safeParse(req.params.id);

  if (!idResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid crop ID",
    });
    return;
  }

  const result = await deleteCropService(idResult.data);

  if (result.status === "in_use") {
    res.status(409).json({
      success: false,
      message:
        "Crop is used by a batch and cannot be deleted; deactivate it instead",
    });
    return;
  }

  if (result.status === "not_found") {
    res.status(404).json({
      success: false,
      message: "Crop not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: result.crop,
  });
};