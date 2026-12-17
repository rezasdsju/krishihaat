import { CropModel } from "./crop.model.js";

export function listActiveCrops() {
  return CropModel.find({ isActive: true })
    .sort({ name: 1 })
    .lean();
}