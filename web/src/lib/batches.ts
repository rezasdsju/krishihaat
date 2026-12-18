import { apiFetch } from "@/lib/api";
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

export interface BatchListParams {
  search?: string;
  category?: string;
  district?: string;
  sort?: string;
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
  isoDate: string;
} {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return { date: toLocalized(value), isoDate: value };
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
    isoDate: parsed.toISOString().slice(0, 10),
  };
}

export function mapApiBatchToBatch(apiBatch: ApiBatch): Batch {
  const { date, isoDate } = formatHarvestDate(apiBatch.harvestDate);

  return {
    id: apiBatch._id,
    title: toLocalized(apiBatch.title),
    crop: toLocalized(apiBatch.cropName),
    category: toLocalized(apiBatch.category),
    description: toLocalized(apiBatch.description),
    district: toLocalized(apiBatch.district),
    date,
    harvestDate: isoDate,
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
