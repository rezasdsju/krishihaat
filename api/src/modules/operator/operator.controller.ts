import type { RequestHandler } from "express";
import {
  getOperatorStats as getOperatorStatsService,
  listOperatorBatches as listOperatorBatchesService,
} from "./operator.service.js";

export const getOperatorStats: RequestHandler = async (req, res) => {
  const operator = req.user;

  if (!operator) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const stats = await getOperatorStatsService(operator.email);

  res.status(200).json({
    success: true,
    data: stats,
  });
};

export const getOperatorBatches: RequestHandler = async (req, res) => {
  const operator = req.user;

  if (!operator) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const batches = await listOperatorBatchesService(operator.email);

  res.status(200).json({
    success: true,
    batches,
  });
};
