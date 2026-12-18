import {
  model,
  models,
  Schema,
  type InferSchemaType,
} from "mongoose";

export const PAYMENT_STATUSES = [
  "VALID",
  "FAILED",
  "CANCELLED",
] as const;

const paymentSchema = new Schema(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
    },
    batchId: {
      type: Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
    },
    tranId: {
      type: String,
      required: true,
      trim: true,
    },
    valId: {
      type: String,
      trim: true,
      default: "",
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      enum: ["BDT"],
      default: "BDT",
      required: true,
    },
    status: {
      type: String,
      enum: PAYMENT_STATUSES,
      required: true,
    },
    cardType: {
      type: String,
      trim: true,
      default: "",
    },
    buyerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    operatorEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    cropName: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

paymentSchema.index({ tranId: 1 }, { unique: true });
paymentSchema.index({ orderId: 1 });
paymentSchema.index({ batchId: 1 });
paymentSchema.index({ operatorEmail: 1, status: 1 });
paymentSchema.index({ buyerEmail: 1, createdAt: -1 });

export type Payment = InferSchemaType<typeof paymentSchema>;
export const PaymentModel =
  models.Payment ?? model("Payment", paymentSchema);
