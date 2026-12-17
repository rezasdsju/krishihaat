import { connection, NextResponse } from "next/server";
import { headers } from "next/headers";
import jwt from "jsonwebtoken";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    await connection();
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { success: false, message: "Not authenticated" },
        { status: 401 },
      );
    }

    const secret = process.env.JWT_SECRET ?? process.env.BETTER_AUTH_SECRET;
    if (!secret) {
      return NextResponse.json(
        { success: false, message: "Authentication secret is not configured" },
        { status: 500 },
      );
    }

    const user = session.user as typeof session.user & {
      role?: "user" | "operator" | "admin";
      isVerified?: boolean;
    };

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        name: user.name,
        role: user.role ?? "user",
        isVerified: user.isVerified ?? false,
      },
      secret,
      { expiresIn: "7d", issuer: "krishihaat", audience: "krishihaat-api" },
    );

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role ?? "user",
        isVerified: user.isVerified ?? false,
      },
    });
  } catch (error) {
    console.error("Failed to issue application token", error);
    return NextResponse.json(
      { success: false, message: "Unable to create authentication token" },
      { status: 500 },
    );
  }
}
