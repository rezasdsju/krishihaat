import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";

const BANGLADESH_PHONE = /^(?:\+8801|01)[3-9]\d{8}$/;

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email(),
  password: z
    .string()
    .min(6)
    .regex(/[A-Z]/)
    .regex(/[a-z]/),
  role: z.enum(["user", "operator"]).catch("user"),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s-]/g, ""))
    .pipe(z.string().regex(BANGLADESH_PHONE)),
  district: z.string().trim().min(1).max(100),
  address: z.string().trim().max(300).optional().default(""),
  farmName: z.string().trim().max(150).optional().default(""),
});

export async function POST(request: Request) {
  try {
    const json: unknown = await request.json();
    const parsed = registerSchema.safeParse(json);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          message: firstError?.message || "Registration details are invalid",
        },
        { status: 400 },
      );
    }

    const data = parsed.data;
    if (data.role === "operator" && data.farmName.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: "Farm or group name is required for operator accounts",
        },
        { status: 400 },
      );
    }

    const url = new URL(request.url);
    url.pathname = "/api/auth/sign-up/email";
    url.search = "";

    const authRequest = new Request(url, {
      method: "POST",
      headers: request.headers,
      body: JSON.stringify({
        name: data.name,
        email: data.email.toLowerCase(),
        password: data.password,
        role: data.role,
        phone: data.phone,
        district: data.district,
        address: data.address,
        farmName: data.role === "operator" ? data.farmName : "",
        isVerified: false,
      }),
    });

    return auth.handler(authRequest);
  } catch (error) {
    console.error("Registration failed", error);
    return NextResponse.json(
      { success: false, message: "Unable to create account" },
      { status: 500 },
    );
  }
}
