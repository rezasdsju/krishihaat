import { z } from "zod";

export const paymentSuccessCallbackSchema = z.object({
  val_id: z.string().trim().min(1),
  tran_id: z.string().trim().min(1),
});

export type PaymentSuccessCallbackInput = z.infer<
  typeof paymentSuccessCallbackSchema
>;

export const paymentFailureCallbackSchema = z.object({
  tran_id: z.string().trim().min(1),
  card_type: z.string().trim().optional(),
});

export type PaymentFailureCallbackInput = z.infer<
  typeof paymentFailureCallbackSchema
>;
