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
