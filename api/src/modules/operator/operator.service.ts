import { BatchModel } from "../batch/batch.model.js";
import { PaymentModel } from "../payment/payment.model.js";

interface BatchStats {
  totalBatches: number;
  openBatches: number;
  totalKgSold: number;
}

interface PaymentStats {
  totalRevenue: number;
}

export async function getOperatorStats(operatorEmail: string) {
  const [batchStats] = await BatchModel.aggregate<BatchStats>([
    { $match: { operatorEmail } },
    {
      $group: {
        _id: null,
        totalBatches: { $sum: 1 },
        openBatches: {
          $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] },
        },
        totalKgSold: {
          $sum: { $subtract: ["$totalKg", "$availableKg"] },
        },
      },
    },
  ]);

  const [paymentStats] = await PaymentModel.aggregate<PaymentStats>([
    { $match: { operatorEmail, status: "VALID" } },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: "$amount" },
      },
    },
  ]);

  return {
    totalBatches: batchStats?.totalBatches ?? 0,
    openBatches: batchStats?.openBatches ?? 0,
    totalKgSold: batchStats?.totalKgSold ?? 0,
    totalRevenue: paymentStats?.totalRevenue ?? 0,
  };
}

export function listOperatorBatches(operatorEmail: string) {
  return BatchModel.find({ operatorEmail })
    .sort({ createdAt: -1, _id: -1 })
    .lean();
}
