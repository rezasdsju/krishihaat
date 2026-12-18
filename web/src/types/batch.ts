export interface LocalizedString {
  en: string;
  bn: string;
}

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

export interface Batch {
  id: string | number;
  title: LocalizedString;
  crop: LocalizedString;
  category: LocalizedString;
  description: LocalizedString;
  district: LocalizedString;
  date: LocalizedString;
  harvestDate: string;
  farm: LocalizedString;
  operator: LocalizedString;
  price: number;
  stock: number;
  totalKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  image: string;
  status: BatchStatus;
}
