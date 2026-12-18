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
    .select("_id name email role isVerified farmName createdAt")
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