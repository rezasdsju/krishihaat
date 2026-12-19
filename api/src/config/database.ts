import mongoose from "mongoose";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongoose = globalThis as unknown as { mongoose?: MongooseCache };
const cached = globalForMongoose.mongoose ?? { conn: null, promise: null };
globalForMongoose.mongoose = cached;

export async function connectDatabase(
  mongoUri: string,
  databaseName: string,
): Promise<typeof mongoose> {
  if (cached.conn && cached.conn.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.conn = null;
    cached.promise = mongoose
      .connect(mongoUri, { dbName: databaseName })
      .then((instance) => {
        cached.conn = instance;
        return instance;
      })
      .catch((error: unknown) => {
        cached.conn = null;
        throw error;
      })
      .finally(() => {
        cached.promise = null;
      });
  }

  return cached.promise;
}
