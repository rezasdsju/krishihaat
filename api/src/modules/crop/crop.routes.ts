import { Router } from "express";
import {
  createCrop,
  getActiveCrops,
  updateCrop,
  updateCropStatus,
} from "./crop.controller.js";
import {
  verifyAdmin,
  verifyToken,
} from "../../middlewares/auth.js";

const router = Router();

router.get("/", getActiveCrops);
router.post("/", verifyToken, verifyAdmin, createCrop);
router.patch("/:id/status", verifyToken, verifyAdmin, updateCropStatus);
router.patch("/:id", verifyToken, verifyAdmin, updateCrop);
export default router;