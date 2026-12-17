import "dotenv/config";
import { connectDatabase } from "./config/database.js";
import { getServerEnv } from "./config/env.js";
import { createApp } from "./app.js";

async function startServer(): Promise<void> {
  const env = getServerEnv();
  if (env.mongoUri) {
    await connectDatabase(env.mongoUri, env.mongoDbName);
  } else {
    console.warn("MONGODB_URI is not set; starting without a database connection");
  }

  const app = createApp(env.clientOrigin);
  app.listen(env.port, () => {
    console.log(`KrishiHaat API listening on port ${env.port}`);
  });
}

void startServer().catch((error: unknown) => {
  console.error("Failed to start KrishiHaat API:", error);
  process.exit(1);
});
