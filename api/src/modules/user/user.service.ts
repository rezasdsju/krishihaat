import { UserModel } from "./user.model.js";
import type { UpdateMyProfileInput } from "./user.validation.js";

const PROFILE_FIELDS =
  "_id name email image role phone district address farmName isVerified createdAt updatedAt";

export function getMyProfile(email: string) {
  return UserModel.findOne({ email }).select(PROFILE_FIELDS).lean();
}

export async function updateMyProfile(
  email: string,
  input: UpdateMyProfileInput,
) {
  const account = await UserModel.findOne({ email }).select("role").lean();

  if (!account) {
    return null;
  }

  const updates: Record<string, string> = {};

  if (input.name !== undefined) updates.name = input.name;
  if (input.image !== undefined) updates.image = input.image;
  if (input.phone !== undefined) updates.phone = input.phone;
  if (input.district !== undefined) updates.district = input.district;
  if (input.address !== undefined) updates.address = input.address;

  if (account.role === "operator" && input.farmName !== undefined) {
    updates.farmName = input.farmName;
  }

  if (Object.keys(updates).length === 0) {
    return getMyProfile(email);
  }

  return UserModel.findOneAndUpdate(
    { email },
    { $set: updates },
    { returnDocument: "after", runValidators: true },
  )
    .select(PROFILE_FIELDS)
    .lean();
}
