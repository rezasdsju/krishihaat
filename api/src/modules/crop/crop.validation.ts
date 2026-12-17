import { z } from "zod";
import { CROP_CATEGORIES } from "./crop.model.js";

export const createCropSchema = z.object({
  name: z.string().trim().min(1, "Crop name is required"),
  category: z.enum(CROP_CATEGORIES),
  image: z.string().trim().optional(),
  season: z.string().trim().optional(),
  description: z.string().trim().optional(),
});

export type CreateCropInput = z.infer<typeof createCropSchema>;

export const updateCropSchema = createCropSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export type UpdateCropInput = z.infer<typeof updateCropSchema>;
export const cropIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid crop ID");

export const cropStatusSchema = z.object({
  isActive: z.boolean(),
});

export type CropStatusInput = z.infer<typeof cropStatusSchema>;