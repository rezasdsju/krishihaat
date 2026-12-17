import { UserModel } from "../user/user.model.js";
import type { ListAdminUsersQuery } from "./admin.validation.js";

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