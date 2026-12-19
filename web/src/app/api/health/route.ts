import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

// export const dynamic = "force-dynamic";

export async function GET() {
  const uri = process.env.MONGODB_URI?.trim();
  const databaseName = process.env.MONGODB_DB_NAME?.trim() || "krishihatt";

  if (!uri) {
    return NextResponse.json(
      { ok: false, database: "not_configured" },
      { status: 500 },
    );
  }

  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
    maxPoolSize: 1,
  });

  try {
    await client.connect();
    await client.db(databaseName).command({ ping: 1 });

    return NextResponse.json({ ok: true, database: "up" });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        database: "down",
        error: error instanceof Error ? error.name : "UnknownError",
        detail:
          error instanceof Error
            ? error.message.slice(0, 200)
            : String(error).slice(0, 200),
      },
      { status: 503 },
    );
  } finally {
    await client.close().catch(() => {});
  }
}
