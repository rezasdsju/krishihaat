import {
  model,
  models,
  Schema,
  type InferSchemaType,
} from "mongoose";

export const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

const cropSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: CROP_CATEGORIES,
    },
    image: {
      type: String,
      trim: true,
    },
    season: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

cropSchema.index({ name: 1 }, { unique: true });

export type Crop = InferSchemaType<typeof cropSchema>;
export const CropModel = models.Crop ?? model("Crop", cropSchema);