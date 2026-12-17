import mongoose from "mongoose";

export async function connectDatabase(
  mongoUri: string,
  databaseName: string,
): Promise<void> {
  await mongoose.connect(mongoUri, { dbName: databaseName });
  console.log("MongoDB connected");
}
