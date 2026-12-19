import { z } from "zod";
import { BATCH_STATUSES } from "../batch/batch.model.js";
import { PAYMENT_STATUSES } from "../payment/payment.model.js";

export const userIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID");

export const operatorVerificationSchema = z.object({
  isVerified: z.boolean(),
});

export const userRoleUpdateSchema = z.object({
  role: z.enum(["user", "operator"]),
});

export type UserRoleUpdateInput = z.infer<typeof userRoleUpdateSchema>;

export const listAdminUsersQuerySchema = z.object({
  role: z.enum(["user", "operator", "admin"]).optional(),
});

export type ListAdminUsersQuery = z.infer<
  typeof listAdminUsersQuerySchema
>;

export const listAdminBatchesQuerySchema = z.object({
  status: z.enum(BATCH_STATUSES).optional(),
});

export type ListAdminBatchesQuery = z.infer<
  typeof listAdminBatchesQuerySchema
>;

export const listAdminPaymentsQuerySchema = z.object({
  status: z.enum(PAYMENT_STATUSES).optional(),
});

export type ListAdminPaymentsQuery = z.infer<
  typeof listAdminPaymentsQuerySchema
>;
