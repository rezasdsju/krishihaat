import type { RequestHandler } from "express";
import {
  getMyProfile as getMyProfileService,
  updateMyProfile as updateMyProfileService,
} from "./user.service.js";
import { updateMyProfileSchema } from "./user.validation.js";

export const getMyProfile: RequestHandler = async (req, res) => {
  const account = req.user;

  if (!account) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const profile = await getMyProfileService(account.email);

  if (!profile) {
    res.status(404).json({
      success: false,
      message: "User not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: profile,
  });
};

export const updateMyProfile: RequestHandler = async (req, res) => {
  const account = req.user;

  if (!account) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const result = updateMyProfileSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid profile data",
      errors: result.error.issues,
    });
    return;
  }

  const profile = await updateMyProfileService(account.email, result.data);

  if (!profile) {
    res.status(404).json({
      success: false,
      message: "User not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: profile,
  });
};
