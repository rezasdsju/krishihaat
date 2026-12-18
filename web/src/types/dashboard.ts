export interface AdminBatch {
  _id: string;
  title: string;
  cropName: string;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  status: string;
}

export interface BuyerOrder {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  farmName: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
  createdAt: string;
}

export interface BuyerPayment {
  _id: string;
  batchId: string;
  tranId: string;
  amount: number;
  currency: string;
  status: string;
  cardType: string;
  cropName: string;
  createdAt: string;
}

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  image: string;
  role: "user" | "operator" | "admin";
  phone: string;
  district: string;
  address: string;
  farmName: string;
  isVerified: boolean;
}

export interface OperatorBatchOrder {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
  createdAt: string;
}

export interface OperatorBatchSummary {
  _id: string;
  title: string;
  cropName: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  status: string;
  farmName: string;
  operatorName: string;
}

export interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
  totalRevenue: number;
}

export interface OperatorProfile {
  isVerified: boolean;
  farmName: string;
}

export interface AdminPayment {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  amount: number;
  currency: string;
  status: "VALID" | "FAILED" | "CANCELLED";
  cardType: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt: string;
}

export interface CategoryRevenue {
  category: string;
  revenue: number;
}

export interface AdminStats {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  totalRevenue: number;
  revenueByCategory: CategoryRevenue[];
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: "user" | "operator" | "admin";
  district?: string;
  farmName?: string;
  isVerified?: boolean;
  createdAt?: string;
}
