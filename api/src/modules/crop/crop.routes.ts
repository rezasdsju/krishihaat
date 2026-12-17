import { Router } from "express";
import {
  createCrop,
  getActiveCrops,
} from "./crop.controller.js";
import {
  verifyAdmin,
  verifyToken,
} from "../../middlewares/auth.js";

const router = Router();

router.get("/", getActiveCrops);
router.post("/", verifyToken, verifyAdmin, createCrop);

export default router;