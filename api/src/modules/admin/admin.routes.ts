import { Router } from "express";
import { verifyAdmin, verifyToken } from "../../middlewares/auth.js";
import { setOperatorVerification } from "./admin.controller.js";

const router = Router();

router.patch(
  "/users/:id/verify",
  verifyToken,
  verifyAdmin,
  setOperatorVerification,
);

export default router;