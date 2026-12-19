import type { UpdateQuery } from "mongoose";
import { CropModel } from "../crop/crop.model.js";
import { OrderModel } from "../order/order.model.js";
import { BatchModel, type Batch } from "./batch.model.js";
import type {
  CreateBatchInput,
  ListBatchesQuery,
  UpdateBatchInput,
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
  availableKg?: { $gt: number };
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

  if (input.inStock === "true") {
    filter.availableKg = { $gt: 0 };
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

export async function updateBatch(
  id: string,
  operatorEmail: string,
  input: UpdateBatchInput,
) {
  const existing = await BatchModel.findOne({ _id: id, operatorEmail }).lean();

  if (!existing) {
    return { status: "not_found" as const };
  }

  if (existing.status !== "open") {
    return { status: "not_open" as const };
  }

  const soldKg = Math.max(0, existing.totalKg - existing.availableKg);
  const nextTotalKg = input.totalKg ?? existing.totalKg;
  const nextMinOrderKg = input.minOrderKg ?? existing.minOrderKg;

  if (nextTotalKg < soldKg) {
    return { status: "below_sold" as const, soldKg };
  }

  if (nextMinOrderKg > nextTotalKg) {
    return { status: "invalid_min_order" as const };
  }

  const cropFields: Partial<
    Pick<Batch, "cropId" | "cropName" | "category">
  > = {};

  if (input.cropId) {
    const crop = await CropModel.findOne({
      _id: input.cropId,
      isActive: true,
    })
      .select("_id name category")
      .lean();

    if (!crop) {
      return { status: "crop_not_found" as const };
    }

    cropFields.cropId = crop._id;
    cropFields.cropName = crop.name;
    cropFields.category = crop.category;
  }

  const fields: Partial<UpdateBatchInput> = { ...input };
  delete fields.cropId;

  const update: UpdateQuery<Batch> = {
    $set: { ...fields, ...cropFields },
  };

  if (input.totalKg !== undefined) {
    update.$inc = { availableKg: input.totalKg - existing.totalKg };
  }

  const batch = await BatchModel.findOneAndUpdate(
    { _id: id, operatorEmail, status: "open" },
    update,
    { returnDocument: "after", runValidators: true },
  ).lean();

  if (!batch) {
    return { status: "not_found" as const };
  }

  return { status: "updated" as const, batch };
}

export async function deleteBatch(id: string, operatorEmail: string) {
  const existing = await BatchModel.findOne({
    _id: id,
    operatorEmail,
  }).lean();

  if (!existing) {
    return { status: "not_found" as const };
  }

  const hasConfirmedOrders = await OrderModel.exists({
    batchId: id,
    status: { $in: ["confirmed", "dispatched", "delivered"] },
  });

  if (hasConfirmedOrders) {
    return { status: "has_orders" as const };
  }

  const batch = await BatchModel.findOneAndDelete({
    _id: id,
    operatorEmail,
  }).lean();

  if (!batch) {
    return { status: "not_found" as const };
  }

  return { status: "deleted" as const, batch };
}

const BATCH_STATUS_TRANSITIONS: Partial<
  Record<Batch["status"], Batch["status"][]>
> = {
  open: ["dispatched", "cancelled"],
  dispatched: ["delivered"],
};

export async function updateBatchStatus(
  id: string,
  operatorEmail: string,
  nextStatus: Batch["status"],
) {
  const existing = await BatchModel.findOne({
    _id: id,
    operatorEmail,
  }).lean();

  if (!existing) {
    return { status: "not_found" as const };
  }

  const currentStatus = existing.status as Batch["status"];
  const allowedStatuses = BATCH_STATUS_TRANSITIONS[currentStatus] ?? [];

  if (!allowedStatuses.includes(nextStatus)) {
    return {
      status: "invalid_transition" as const,
      currentStatus,
    };
  }

  const batch = await BatchModel.findOneAndUpdate(
    { _id: id, operatorEmail, status: currentStatus },
    { $set: { status: nextStatus } },
    { returnDocument: "after", runValidators: true },
  ).lean();

  if (!batch) {
    return { status: "conflict" as const };
  }

  if (currentStatus === "open" && nextStatus === "dispatched") {
    await OrderModel.updateMany(
      { batchId: id, status: "confirmed" },
      { $set: { status: "dispatched" } },
    );
  } else if (currentStatus === "dispatched" && nextStatus === "delivered") {
    await OrderModel.updateMany(
      { batchId: id, status: "dispatched" },
      { $set: { status: "delivered" } },
    );
  } else if (currentStatus === "open" && nextStatus === "cancelled") {
    await OrderModel.updateMany(
      { batchId: id, status: "confirmed" },
      {
        $set: {
          status: "cancelled",
          paymentStatus: "refund_pending",
        },
      },
    );
  }

  return { status: "updated" as const, batch };
}

export async function listBatchOrders(id: string, operatorEmail: string) {
  const batch = await BatchModel.findOne({
    _id: id,
    operatorEmail,
  })
    .select("_id")
    .lean();

  if (!batch) {
    return { status: "not_found" as const };
  }

  const orders = await OrderModel.find({
    batchId: id,
    operatorEmail,
  })
    .sort({ createdAt: -1, _id: -1 })
    .lean();

  return { status: "ok" as const, orders };
}