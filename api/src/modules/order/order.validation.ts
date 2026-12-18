import { z } from "zod";
import { batchIdSchema } from "../batch/batch.validation.js";

export const createOrderSchema = z.object({
  batchId: batchIdSchema,
  quantityKg: z.coerce
    .number()
    .int("Quantity must be a whole number")
    .positive("Quantity must be positive"),
  buyerPhone: z.string().trim().min(1, "Phone number is required").max(30),
  deliveryDistrict: z
    .string()
    .trim()
    .min(1, "Delivery district is required")
    .max(100),
  deliveryAddress: z
    .string()
    .trim()
    .min(1, "Delivery address is required")
    .max(500),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
