import { Router } from "express";
import { verifyAdmin, verifyToken } from "../../middlewares/auth.js";
import {
  getAdminBatches,
  getAdminPayments,
  getAdminStats,
  getAdminUsers,
  setOperatorVerification,
  updateUserRole,
} from "./admin.controller.js";

const router = Router();

router.get("/batches", verifyToken, verifyAdmin, getAdminBatches);
router.get("/payments", verifyToken, verifyAdmin, getAdminPayments);
router.get("/stats", verifyToken, verifyAdmin, getAdminStats);
router.get("/users", verifyToken, verifyAdmin, getAdminUsers);

router.patch(
  "/users/:id/verify",
  verifyToken,
  verifyAdmin,
  setOperatorVerification,
);

router.patch("/users/:id/role", verifyToken, verifyAdmin, updateUserRole);

export default router;