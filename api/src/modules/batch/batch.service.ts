import { CropModel } from "../crop/crop.model.js";
import { BatchModel } from "./batch.model.js";
import type { CreateBatchInput } from "./batch.validation.js";

export interface BatchOperatorContext {
  name: string;
  email: string;
  farmName: string;
}

export async function createBatch(
  input: CreateBatchInput,
  operator: BatchOperatorContext,
) {
  const crop = await CropModel.findOne({
    _id: input.cropId,
    isActive: true,
  })
    .select("_id name category")
    .lean();

  if (!crop) {
    return null;
  }

  return BatchModel.create({
    ...input,
    cropId: crop._id,
    cropName: crop.name,
    category: crop.category,
    availableKg: input.totalKg,
    status: "open",
    operatorName: operator.name,
    operatorEmail: operator.email,
    farmName: operator.farmName,
  });
}