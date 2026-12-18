import { Router } from "express";
import { verifyToken, verifyUser } from "../../middlewares/auth.js";
import { harvestAssistant } from "./ai.controller.js";

const router = Router();

router.post(
  "/harvest-assistant",
  verifyToken,
  verifyUser,
  harvestAssistant,
);

export default router;
