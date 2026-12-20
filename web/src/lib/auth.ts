import dns from 'node:dns';
dns.setServers(['8.8.8.8', '8.8.4.4']);
import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { z } from "zod";

const mongoUri = process.env.MONGODB_URI?.trim() ?? "";
const mongoDatabaseName =
  process.env.MONGODB_DB_NAME?.trim() || "krishihatt";

if (!mongoUri) {
  throw new Error("MONGODB_URI is required for authentication");
}

if (!process.env.BETTER_AUTH_SECRET) {
  throw new Error("BETTER_AUTH_SECRET is required for authentication");
}

function createAuthInstance() {
  const mongoClient = new MongoClient(mongoUri, {
    serverSelectionTimeoutMS: 10_000,
    connectTimeoutMS: 10_000,
    maxPoolSize: 5,
    minPoolSize: 0,
  });
  const database = mongoClient.db(mongoDatabaseName);

  const auth = betterAuth({
    database: mongodbAdapter(database, {
      client: mongoClient,
      transaction: false,
    }),
    secret: process.env.BETTER_AUTH_SECRET,
    baseURL: process.env.BETTER_AUTH_URL,
    trustedOrigins: [
      "http://localhost:3000",
      ...(process.env.BETTER_AUTH_TRUSTED_ORIGIN
        ? [process.env.BETTER_AUTH_TRUSTED_ORIGIN]
        : []),
    ],
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      minPasswordLength: 6,
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      },
    },
    user: {
      additionalFields: {
        role: {
          type: ["user", "operator", "admin"],
          required: false,
          defaultValue: "user",
          input: true,
          validator: {
            input: z.enum(["user", "operator", "admin"]),
            output: z.enum(["user", "operator", "admin"]),
          },
        },
        phone: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        district: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        address: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        farmName: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        isVerified: {
          type: "boolean",
          required: false,
          defaultValue: false,
          input: false,
        },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => {
            const data = user as Record<string, unknown>;
            const role = data.role === "operator" ? "operator" : "user";
            const phone = typeof data.phone === "string" ? data.phone.trim() : "";
            const district =
              typeof data.district === "string" ? data.district.trim() : "";
            const address =
              typeof data.address === "string" ? data.address.trim() : "";
            const farmName =
              role === "operator" && typeof data.farmName === "string"
                ? data.farmName.trim()
                : "";

            return {
              data: {
                ...user,
                role,
                phone,
                district,
                address,
                farmName,
                isVerified: false,
              },
            };
          },
        },
      },
    },
    plugins: [nextCookies()],
  });

  mongoClient.on("topologyClosed", () => {
    if (current?.client === mongoClient) {
      current = null;
      console.warn(
        "MongoDB topology closed; a fresh auth database client will be created on the next request",
      );
    }
  });

  return { client: mongoClient, auth };
}

type AuthInstance = ReturnType<typeof createAuthInstance>;

let current: AuthInstance | null = null;

function getAuthInstance(): AuthInstance {
  if (!current) {
    current = createAuthInstance();
  }
  return current;
}

export const auth = new Proxy({} as AuthInstance["auth"], {
  get(_target, property) {
    const instance = getAuthInstance().auth;
    const value = Reflect.get(instance, property, instance) as unknown;
    return typeof value === "function" ? value.bind(instance) : value;
  },
  has(_target, property) {
    return property in getAuthInstance().auth;
  },
});
