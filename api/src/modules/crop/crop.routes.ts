import { Router } from "express";
import {
  createCrop,
  deleteCrop,
  getActiveCrops,
  getAllCrops,
  updateCrop,
  updateCropStatus,
} from "./crop.controller.js";
import {
  verifyAdmin,
  verifyToken,
} from "../../middlewares/auth.js";

const router = Router();

router.get("/", getActiveCrops);
router.get("/all", verifyToken, verifyAdmin, getAllCrops);
router.post("/", verifyToken, verifyAdmin, createCrop);
router.patch("/:id/status", verifyToken, verifyAdmin, updateCropStatus);
router.patch("/:id", verifyToken, verifyAdmin, updateCrop);
router.delete("/:id", verifyToken, verifyAdmin, deleteCrop);
export default router;