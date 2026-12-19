import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import mongoose from "mongoose";

export type AppRole = "user" | "operator" | "admin";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
        role: AppRole;
        isVerified: boolean;
        farmName?: string;
      };
    }
  }
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error("JWT_SECRET is required for protected API routes");
  }
  return secret;
}

export function verifyToken(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Authentication token is required",
    });
    return;
  }

  try {
    const token = authorization.slice("Bearer ".length).trim();
    const payload = jwt.verify(token, getJwtSecret(), {
      issuer: "krishihaat",
      audience: "krishihaat-api",
    }) as JwtPayload & {
      sub?: string;
      email?: string;
      name?: string;
      role?: AppRole;
      isVerified?: boolean;
    };

    if (!payload.sub || !payload.email) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
      return;
    }

    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name ?? "",
      role: payload.role ?? "user",
      isVerified: payload.isVerified ?? false,
    };
    next();
  } catch {
    res.status(401).json({
      success: false,
      message: "Invalid or expired authentication token",
    });
  }
}

function normalizeRole(role: unknown): AppRole {
  return role === "operator" || role === "admin" ? role : "user";
}

async function findAccount(email: string) {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("Database is not connected");
  }

  return db.collection("user").findOne(
    { email },
    { projection: { role: 1, isVerified: 1, farmName: 1 } },
  );
}

export function requireRole(...roles: AppRole[]) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication is required",
      });
      return;
    }

    try {
      const account = await findAccount(req.user.email);

      if (!account) {
        res.status(401).json({
          success: false,
          message: "Invalid authentication token",
        });
        return;
      }

      const role = normalizeRole(account.role);

      if (!roles.includes(role)) {
        res.status(403).json({
          success: false,
          message: "You do not have permission to access this resource",
        });
        return;
      }

      req.user.role = role;
      req.user.isVerified = account.isVerified === true;

      const farmName =
        typeof account.farmName === "string" ? account.farmName.trim() : "";
      if (farmName) {
        req.user.farmName = farmName;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}

export const verifyUser = requireRole("user");
export const verifyOperator = requireRole("operator");
export const verifyAdmin = requireRole("admin");

export async function requireVerifiedOperator(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.user) {
    res.status(401).json({
      success: false,
      message: "Authentication is required",
    });
    return;
  }

  try {
    const account = await findAccount(req.user.email);

    if (!account) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token",
      });
      return;
    }

    if (normalizeRole(account.role) !== "operator") {
      res.status(403).json({
        success: false,
        message: "Operator access is required",
      });
      return;
    }

    if (account.isVerified !== true) {
      res.status(403).json({
        success: false,
        message: "Operator verification is required",
      });
      return;
    }

    const farmName =
      typeof account.farmName === "string" ? account.farmName.trim() : "";

    if (!farmName) {
      res.status(403).json({
        success: false,
        message: "Operator farm name is required",
      });
      return;
    }

    req.user.role = "operator";
    req.user.isVerified = true;
    req.user.farmName = farmName;
    next();
  } catch (error) {
    next(error);
  }
}
