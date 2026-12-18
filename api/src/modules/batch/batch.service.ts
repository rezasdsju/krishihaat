import { CropModel } from "../crop/crop.model.js";
import { BatchModel, type Batch } from "./batch.model.js";
import type {
  CreateBatchInput,
  ListBatchesQuery,
} from "./batch.validation.js";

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

const BATCH_SORT_MAP: Record<
  NonNullable<ListBatchesQuery["sort"]>,
  Record<string, 1 | -1>
> = {
  "price-asc": { pricePerKg: 1, _id: -1 },
  "price-desc": { pricePerKg: -1, _id: -1 },
  "harvest-asc": { harvestDate: 1, _id: -1 },
};

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

type BatchFilter = {
  status: "open";
  category?: Batch["category"];
  district?: string;
  $or?: Array<{ title: RegExp } | { cropName: RegExp }>;
};

export async function listBatches(input: ListBatchesQuery) {
  const filter: BatchFilter = { status: "open" };

  if (input.category) {
    filter.category = input.category;
  }

  if (input.district) {
    filter.district = input.district;
  }

  if (input.search) {
    const pattern = new RegExp(escapeRegex(input.search), "i");
    filter.$or = [{ title: pattern }, { cropName: pattern }];
  }

  const sortBy = input.sort
    ? BATCH_SORT_MAP[input.sort]
    : { createdAt: -1 as const, _id: -1 as const };

  const skip = (input.page - 1) * input.limit;

  const [batches, total] = await Promise.all([
    BatchModel.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(input.limit)
      .lean(),
    BatchModel.countDocuments(filter),
  ]);

  return {
    batches,
    total,
    page: input.page,
    totalPages: Math.ceil(total / input.limit),
  };
}

export function getBatchById(id: string) {
  return BatchModel.findById(id).lean();
}