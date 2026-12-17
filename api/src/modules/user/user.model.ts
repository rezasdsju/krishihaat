import {
  model,
  models,
  Schema,
  type InferSchemaType,
} from "mongoose";

const USER_ROLES = ["user", "operator", "admin"] as const;

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    image: { type: String, default: "" },
    role: {
      type: String,
      enum: USER_ROLES,
      default: "user",
      required: true,
    },
    phone: { type: String, default: "" },
    district: { type: String, default: "" },
    address: { type: String, default: "" },
    farmName: { type: String, default: "" },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true, collection: "user" },
);

userSchema.index({ email: 1 }, { unique: true });

export type User = InferSchemaType<typeof userSchema>;
export const UserModel = models.User ?? model("User", userSchema);