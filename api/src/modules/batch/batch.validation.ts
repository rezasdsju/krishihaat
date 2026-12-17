import { z } from "zod";
import { cropIdSchema } from "../crop/crop.validation.js";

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
