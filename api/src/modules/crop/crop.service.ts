import { BatchModel } from "../batch/batch.model.js";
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

export function listAllCrops() {
  return CropModel.find().sort({ name: 1 }).lean();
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

export async function deleteCrop(id: string) {
  const usedByBatch = await BatchModel.exists({ cropId: id });

  if (usedByBatch) {
    return { status: "in_use" as const };
  }

  const crop = await CropModel.findByIdAndDelete(id).lean();

  if (!crop) {
    return { status: "not_found" as const };
  }

  return { status: "deleted" as const, crop };
}