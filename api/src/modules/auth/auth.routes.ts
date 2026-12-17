import { Router } from "express";
import {
  verifyAdmin,
  verifyOperator,
  verifyToken,
  verifyUser,
} from "../../middlewares/auth.js";
import {
  adminOnly,
  getCurrentUser,
  operatorOnly,
  userOnly,
} from "./auth.controller.js";

const router = Router();

router.get("/me", verifyToken, getCurrentUser);
router.get("/user-only", verifyToken, verifyUser, userOnly);
router.get("/operator-only", verifyToken, verifyOperator, operatorOnly);
router.get("/admin-only", verifyToken, verifyAdmin, adminOnly);

export default router;