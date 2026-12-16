import type { NextFunction, Request, Response } from "express";

export function notFoundHandler(
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const message =
    error instanceof Error ? error.message : "Internal server error";

  console.error(error);
  res.status(500).json({
    success: false,
    message,
  });
}
