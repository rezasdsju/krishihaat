import { ApiError, apiFetch } from "@/lib/api";
import type { Batch, BatchStatus, LocalizedString } from "@/types/batch";

export interface ApiBatch {
  _id: string;
  cropId: string;
  cropName: string;
  category: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt?: string;
  updatedAt?: string;
}

interface ApiBatchListResponse {
  success: boolean;
  batches: ApiBatch[];
  total: number;
  page: number;
  totalPages: number;
}

interface ApiBatchDetailResponse {
  success: boolean;
  data: ApiBatch;
}

export interface BatchListParams {
  search?: string;
  category?: string;
  district?: string;
  sort?: string;
  inStock?: boolean;
  page?: number;
  limit?: number;
}

export interface BatchListResult {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
}

function toLocalized(value: string): LocalizedString {
  return { en: value, bn: value };
}

function formatHarvestDate(value: string): {
  date: LocalizedString;
  timestamp: string;
} {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return { date: toLocalized(value), timestamp: value };
  }

  const options: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  };

  return {
    date: {
      en: new Intl.DateTimeFormat("en-GB", options).format(parsed),
      bn: new Intl.DateTimeFormat("bn-BD", options).format(parsed),
    },
    timestamp: parsed.toISOString(),
  };
}

export function mapApiBatchToBatch(apiBatch: ApiBatch): Batch {
  const { date, timestamp } = formatHarvestDate(apiBatch.harvestDate);

  return {
    id: apiBatch._id,
    title: toLocalized(apiBatch.title),
    crop: toLocalized(apiBatch.cropName),
    category: toLocalized(apiBatch.category),
    description: toLocalized(apiBatch.description),
    district: toLocalized(apiBatch.district),
    date,
    harvestDate: timestamp,
    farm: toLocalized(apiBatch.farmName),
    operator: toLocalized(apiBatch.operatorName),
    price: apiBatch.pricePerKg,
    stock: apiBatch.availableKg,
    totalKg: apiBatch.totalKg,
    minOrderKg: apiBatch.minOrderKg,
    deliveryCharge: apiBatch.deliveryCharge,
    image: apiBatch.image,
    status: apiBatch.status,
  };
}

export async function fetchBatches(
  params: BatchListParams = {},
  signal?: AbortSignal,
): Promise<BatchListResult> {
  const query = new URLSearchParams();

  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.category) query.set("category", params.category);
  if (params.district) query.set("district", params.district);
  if (params.sort) query.set("sort", params.sort);
  if (params.inStock) query.set("inStock", "true");
  query.set("page", String(params.page ?? 1));
  query.set("limit", String(params.limit ?? 9));

  const response = await apiFetch<ApiBatchListResponse>(
    `/api/batches?${query.toString()}`,
    { signal, cache: "no-store" },
  );

  return {
    batches: response.batches.map(mapApiBatchToBatch),
    total: response.total,
    page: response.page,
    totalPages: response.totalPages,
  };
}

export async function fetchBatchById(id: string): Promise<Batch | null> {
  if (!/^[0-9a-fA-F]{24}$/.test(id)) {
    return null;
  }

  try {
    const response = await apiFetch<ApiBatchDetailResponse>(
      `/api/batches/${encodeURIComponent(id)}`,
      { cache: "no-store" },
    );

    return mapApiBatchToBatch(response.data);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 400 || error.status === 404)
    ) {
      return null;
    }

    throw error;
  }
}
