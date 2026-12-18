import { Router } from "express";
import { verifyAdmin, verifyToken } from "../../middlewares/auth.js";
import {
  getAdminBatches,
  getAdminPayments,
  getAdminUsers,
  setOperatorVerification,
} from "./admin.controller.js";

const router = Router();

router.get("/batches", verifyToken, verifyAdmin, getAdminBatches);
router.get("/payments", verifyToken, verifyAdmin, getAdminPayments);
router.get("/users", verifyToken, verifyAdmin, getAdminUsers);

router.patch(
  "/users/:id/verify",
  verifyToken,
  verifyAdmin,
  setOperatorVerification,
);

export default router;