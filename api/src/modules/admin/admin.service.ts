import { BatchModel } from "../batch/batch.model.js";
import { PaymentModel } from "../payment/payment.model.js";
import { UserModel } from "../user/user.model.js";
import type {
  ListAdminBatchesQuery,
  ListAdminPaymentsQuery,
  ListAdminUsersQuery,
} from "./admin.validation.js";

export function updateOperatorVerification(
  userId: string,
  isVerified: boolean,
) {
  return UserModel.findOneAndUpdate(
    { _id: userId, role: "operator" },
    { $set: { isVerified } },
    { returnDocument: "after", runValidators: true },
  )
    .select("_id name email role isVerified farmName")
    .lean();
}

export function listAdminUsers(query: ListAdminUsersQuery) {
  const filter = query.role ? { role: query.role } : {};

  return UserModel.find(filter)
    .select("_id name email image role district isVerified farmName createdAt")
    .sort({ createdAt: -1 })
    .lean();
}

export function listAdminBatches(query: ListAdminBatchesQuery) {
  const filter = query.status ? { status: query.status } : {};

  return BatchModel.find(filter)
    .select(
      "_id cropName title operatorName operatorEmail farmName harvestDate totalKg availableKg status createdAt",
    )
    .sort({ createdAt: -1, _id: -1 })
    .lean();
}

export async function listAdminPayments(query: ListAdminPaymentsQuery) {
  const filter = query.status ? { status: query.status } : {};

  const [payments, revenueStats] = await Promise.all([
    PaymentModel.find(filter)
      .select(
        "_id orderId batchId tranId amount currency status cardType buyerEmail operatorEmail cropName createdAt",
      )
      .sort({ createdAt: -1, _id: -1 })
      .lean(),
    PaymentModel.aggregate<{ totalValidRevenue: number }>([
      { $match: { status: "VALID" } },
      {
        $group: {
          _id: null,
          totalValidRevenue: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  return {
    payments,
    totalValidRevenue: revenueStats[0]?.totalValidRevenue ?? 0,
  };
}

interface AdminUserStats {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
}

interface AdminBatchStats {
  totalBatches: number;
}

interface AdminPaymentStats {
  totalRevenue: number;
}

interface CategoryRevenue {
  category: string;
  revenue: number;
}

export async function getAdminStats() {
  const [userStats, batchStats, paymentStats, revenueByCategory] =
    await Promise.all([
      UserModel.aggregate<AdminUserStats>([
        {
          $group: {
            _id: null,
            totalUsers: { $sum: 1 },
            totalOperators: {
              $sum: { $cond: [{ $eq: ["$role", "operator"] }, 1, 0] },
            },
            pendingOperators: {
              $sum: {
                $cond: [
                  {
                    $and: [
                      { $eq: ["$role", "operator"] },
                      { $ne: ["$isVerified", true] },
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),
      BatchModel.aggregate<AdminBatchStats>([
        {
          $group: {
            _id: null,
            totalBatches: { $sum: 1 },
          },
        },
      ]),
      PaymentModel.aggregate<AdminPaymentStats>([
        { $match: { status: "VALID" } },
        {
          $group: {
            _id: null,
            totalRevenue: { $sum: "$amount" },
          },
        },
      ]),
      PaymentModel.aggregate<CategoryRevenue>([
        { $match: { status: "VALID" } },
        {
          $lookup: {
            from: BatchModel.collection.name,
            localField: "batchId",
            foreignField: "_id",
            as: "batch",
          },
        },
        {
          $unwind: {
            path: "$batch",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $group: {
            _id: { $ifNull: ["$batch.category", "Unknown"] },
            revenue: { $sum: "$amount" },
          },
        },
        {
          $project: {
            _id: 0,
            category: "$_id",
            revenue: 1,
          },
        },
        { $sort: { revenue: -1, category: 1 } },
      ]),
    ]);

  return {
    totalUsers: userStats[0]?.totalUsers ?? 0,
    totalOperators: userStats[0]?.totalOperators ?? 0,
    pendingOperators: userStats[0]?.pendingOperators ?? 0,
    totalBatches: batchStats[0]?.totalBatches ?? 0,
    totalRevenue: paymentStats[0]?.totalRevenue ?? 0,
    revenueByCategory,
  };
}