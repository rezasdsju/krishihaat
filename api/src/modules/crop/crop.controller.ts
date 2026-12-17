import type { RequestHandler } from "express";
import { listActiveCrops } from "./crop.service.js";

export const getActiveCrops: RequestHandler = async (_req, res) => {
  const crops = await listActiveCrops();

  res.status(200).json({
    success: true,
    data: crops,
  });
};