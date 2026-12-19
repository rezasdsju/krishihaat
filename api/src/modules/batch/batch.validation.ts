import { z } from "zod";
import { cropIdSchema } from "../crop/crop.validation.js";
import { CROP_CATEGORIES } from "../crop/crop.model.js";
import { BATCH_STATUSES } from "./batch.model.js";

const batchFieldsSchema = z.object({
  cropId: cropIdSchema,
  title: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(2000),
  image: z.string().trim().min(1),
  district: z.string().trim().min(1).max(100),
  harvestDate: z.coerce.date().refine(
    (date) => date.getTime() > Date.now(),
    { message: "Harvest date must be in the future" },
  ),
  totalKg: z.coerce.number().positive(),
  pricePerKg: z.coerce.number().positive(),
  minOrderKg: z.coerce.number().positive(),
  deliveryCharge: z.coerce.number().min(0),
});

export const createBatchSchema = batchFieldsSchema.refine(
  (data) => data.minOrderKg <= data.totalKg,
  {
    path: ["minOrderKg"],
    message: "Minimum order cannot exceed total batch quantity",
  },
);

export const updateBatchSchema = batchFieldsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  })
  .refine(
    (data) =>
      data.minOrderKg === undefined ||
      data.totalKg === undefined ||
      data.minOrderKg <= data.totalKg,
    {
      path: ["minOrderKg"],
      message: "Minimum order cannot exceed total batch quantity",
    },
  );

export type CreateBatchInput = z.infer<typeof createBatchSchema>;
export type UpdateBatchInput = z.infer<typeof updateBatchSchema>;

export const listBatchesQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.enum(CROP_CATEGORIES).optional(),
  district: z.string().trim().max(100).optional(),
  sort: z.enum(["price-asc", "price-desc", "harvest-asc"]).optional(),
  inStock: z.enum(["true", "false"]).optional().catch(undefined),
  page: z.coerce.number().int().min(1).catch(1),
  limit: z.coerce.number().int().min(1).max(50).catch(9),
});

export type ListBatchesQuery = z.infer<typeof listBatchesQuerySchema>;

export const batchIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid batch ID");

export const batchStatusSchema = z.object({
  status: z.enum(BATCH_STATUSES),
});

export type BatchStatusInput = z.infer<typeof batchStatusSchema>;
