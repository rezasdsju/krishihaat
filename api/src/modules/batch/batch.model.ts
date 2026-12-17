import {
  model,
  models,
  Schema,
  type InferSchemaType,
} from "mongoose";
import { CROP_CATEGORIES } from "../crop/crop.model.js";

export const BATCH_STATUSES = [
  "open",
  "dispatched",
  "delivered",
  "cancelled",
] as const;

const batchSchema = new Schema(
  {
    cropId: {
      type: Schema.Types.ObjectId,
      ref: "Crop",
      required: true,
    },
    cropName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: CROP_CATEGORIES,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
      required: true,
      trim: true,
    },
    district: {
      type: String,
      required: true,
      trim: true,
    },
    harvestDate: {
      type: Date,
      required: true,
    },
    totalKg: {
      type: Number,
      required: true,
      min: 0.01,
    },
    availableKg: {
      type: Number,
      required: true,
      min: 0,
    },
    pricePerKg: {
      type: Number,
      required: true,
      min: 0,
    },
    minOrderKg: {
      type: Number,
      required: true,
      min: 0.01,
    },
    deliveryCharge: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: BATCH_STATUSES,
      default: "open",
      required: true,
    },
    operatorName: {
      type: String,
      required: true,
      trim: true,
    },
    operatorEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    farmName: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

batchSchema.index({ status: 1, availableKg: 1, harvestDate: 1 });
batchSchema.index({ operatorEmail: 1, status: 1 });
batchSchema.index({ cropId: 1 });
batchSchema.index({ district: 1, status: 1 });
batchSchema.index({ category: 1, status: 1 });

export type Batch = InferSchemaType<typeof batchSchema>;
export const BatchModel = models.Batch ?? model("Batch", batchSchema);