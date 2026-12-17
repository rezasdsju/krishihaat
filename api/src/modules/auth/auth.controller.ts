import type { RequestHandler } from "express";

export const getCurrentUser: RequestHandler = (req, res) => {
  res.status(200).json({ success: true, data: req.user });
};

export const userOnly: RequestHandler = (_req, res) => {
  res.status(200).json({ success: true, message: "Buyer access granted" });
};

export const operatorOnly: RequestHandler = (_req, res) => {
  res.status(200).json({ success: true, message: "Operator access granted" });
};

export const adminOnly: RequestHandler = (_req, res) => {
  res.status(200).json({ success: true, message: "Admin access granted" });
};