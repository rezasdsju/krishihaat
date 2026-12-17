import { z } from "zod";

export const userIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid user ID");

export const operatorVerificationSchema = z.object({
  isVerified: z.boolean(),
});

export const listAdminUsersQuerySchema = z.object({
  role: z.enum(["user", "operator", "admin"]).optional(),
});

export type ListAdminUsersQuery = z.infer<
  typeof listAdminUsersQuerySchema
>;
