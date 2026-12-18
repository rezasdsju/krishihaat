import { Router } from "express";
import { verifyToken } from "../../middlewares/auth.js";
import { getMyProfile, updateMyProfile } from "./user.controller.js";

const router = Router();

router.get("/me", verifyToken, getMyProfile);
router.patch("/me", verifyToken, updateMyProfile);

export default router;
