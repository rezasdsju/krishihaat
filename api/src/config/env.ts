export function getServerEnv() {
  return {
    port: Number(process.env.PORT || 5000),
    mongoUri: process.env.MONGODB_URI?.trim(),
    clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
    jwtSecret: process.env.JWT_SECRET?.trim(),
  };
}
