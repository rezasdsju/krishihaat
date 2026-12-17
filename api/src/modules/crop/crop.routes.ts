import { Router } from "express";
import { getActiveCrops } from "./crop.controller.js";

const router = Router();

router.get("/", getActiveCrops);

export default router;