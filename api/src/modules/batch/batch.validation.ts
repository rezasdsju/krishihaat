import { z } from "zod";
import { cropIdSchema } from "../crop/crop.validation.js";
import { CROP_CATEGORIES } from "../crop/crop.model.js";

export const createBatchSchema = z
  .object({
    cropId: cropIdSchema,
    title: z.string().trim().min(1).max(120),
    description: z.string().trim().min(1).max(2000),
    image: z.string().trim().min(1),
    district: z.string().trim().min(1).max(100),
    harvestDate: z.coerce.date(),
    totalKg: z.coerce.number().positive(),
    pricePerKg: z.coerce.number().positive(),
    minOrderKg: z.coerce.number().positive(),
    deliveryCharge: z.coerce.number().min(0),
  })
  .refine((data) => data.minOrderKg <= data.totalKg, {
    path: ["minOrderKg"],
    message: "Minimum order cannot exceed total batch quantity",
  });

export type CreateBatchInput = z.infer<typeof createBatchSchema>;

export const listBatchesQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.enum(CROP_CATEGORIES).optional(),
  district: z.string().trim().max(100).optional(),
  sort: z.enum(["price-asc", "price-desc", "harvest-asc"]).optional(),
  page: z.coerce.number().int().min(1).catch(1),
  limit: z.coerce.number().int().min(1).max(50).catch(9),
});

export type ListBatchesQuery = z.infer<typeof listBatchesQuerySchema>;

export const batchIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid batch ID");
