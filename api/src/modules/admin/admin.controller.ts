import type { RequestHandler } from "express";
import {
  getAdminStats as getAdminStatsService,
  listAdminBatches,
  listAdminPayments,
  listAdminUsers,
  updateOperatorVerification as updateOperatorVerificationService,
  updateUserRole as updateUserRoleService,
} from "./admin.service.js";
import {
  listAdminBatchesQuerySchema,
  listAdminPaymentsQuerySchema,
  listAdminUsersQuerySchema,
  operatorVerificationSchema,
  userIdSchema,
  userRoleUpdateSchema,
} from "./admin.validation.js";

export const setOperatorVerification: RequestHandler = async (req, res) => {
  const idResult = userIdSchema.safeParse(req.params.id);
  const bodyResult = operatorVerificationSchema.safeParse(req.body);

  if (!idResult.success || !bodyResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid user ID or verification status",
    });
    return;
  }

  const operator = await updateOperatorVerificationService(
    idResult.data,
    bodyResult.data.isVerified,
  );

  if (!operator) {
    res.status(404).json({
      success: false,
      message: "Operator not found",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: operator,
  });
};

export const updateUserRole: RequestHandler = async (req, res) => {
  const idResult = userIdSchema.safeParse(req.params.id);
  const bodyResult = userRoleUpdateSchema.safeParse(req.body);

  if (!idResult.success || !bodyResult.success) {
    res.status(400).json({
      success: false,
      message: "Invalid user ID or role",
    });
    return;
  }

  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  const result = await updateUserRoleService(
    idResult.data,
    { id: req.user.id, email: req.user.email },
    bodyResult.data.role,
  );

  if (result.status === "not_found") {
    res.status(404).json({
      success: false,
      message: "User not found",
    });
    return;
  }

  if (result.status === "self_forbidden") {
    res.status(403).json({
      success: false,
      message: "You cannot change your own role",
    });
    return;
  }

  if (result.status === "admin_forbidden") {
    res.status(403).json({
      success: false,
      message: "Admin roles cannot be changed",
    });
    return;
  }

  res.status(200).json({
    success: true,
    data: result.user,
  });
};

export const getAdminUsers: RequestHandler = async (req, res) => {
  const result = listAdminUsersQuerySchema.safeParse(req.query);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid user filter",
      errors: result.error.issues,
    });
    return;
  }

  const users = await listAdminUsers(result.data);

  res.status(200).json({
    success: true,
    data: users,
  });
};

export const getAdminBatches: RequestHandler = async (req, res) => {
  const result = listAdminBatchesQuerySchema.safeParse(req.query);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid batch filter",
      errors: result.error.issues,
    });
    return;
  }

  const batches = await listAdminBatches(result.data);

  res.status(200).json({
    success: true,
    data: batches,
  });
};

export const getAdminPayments: RequestHandler = async (req, res) => {
  const result = listAdminPaymentsQuerySchema.safeParse(req.query);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Invalid payment filter",
      errors: result.error.issues,
    });
    return;
  }

  const data = await listAdminPayments(result.data);

  res.status(200).json({
    success: true,
    payments: data.payments,
    totalValidRevenue: data.totalValidRevenue,
  });
};

export const getAdminStats: RequestHandler = async (_req, res) => {
  const stats = await getAdminStatsService();

  res.status(200).json({
    success: true,
    data: stats,
  });
};