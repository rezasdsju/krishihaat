import { z } from "zod";

export const updateMyProfileSchema = z
  .object({
    name: z.string().trim().min(2, "Name is too short").max(100).optional(),
    image: z
      .union([
        z.literal(""),
        z.string().trim().max(500).url("Photo must be a valid URL"),
      ])
      .optional(),
    phone: z.string().trim().max(30).optional(),
    district: z.string().trim().max(100).optional(),
    address: z.string().trim().max(500).optional(),
    farmName: z.string().trim().max(150).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one profile field is required",
  });

export type UpdateMyProfileInput = z.infer<typeof updateMyProfileSchema>;
