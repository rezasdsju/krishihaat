import { CropModel } from "./crop.model.js";
import type {
  CreateCropInput,
  CropStatusInput,
  UpdateCropInput,
} from "./crop.validation.js";
export function listActiveCrops() {
  return CropModel.find({ isActive: true })
    .sort({ name: 1 })
    .lean();
}

export function createCrop(input: CreateCropInput) {
  return CropModel.create(input);
}

export function updateCrop(id: string, input: UpdateCropInput) {
  return CropModel.findByIdAndUpdate(id, input, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
}

export function updateCropStatus(id: string, input: CropStatusInput) {
  return CropModel.findByIdAndUpdate(id, input, {
    returnDocument: "after",
    runValidators: true,
  }).lean();
}