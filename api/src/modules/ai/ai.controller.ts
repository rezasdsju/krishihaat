import type { RequestHandler } from "express";
import { askHarvestAssistant } from "./ai.service.js";
import { harvestAssistantSchema } from "./ai.validation.js";

export const harvestAssistant: RequestHandler = async (req, res) => {
  const result = harvestAssistantSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: "Please enter a valid question",
      errors: result.error.issues,
    });
    return;
  }

  const assistantResult = await askHarvestAssistant(result.data);

  if (assistantResult.status === "success") {
    res.status(200).json({
      success: true,
      reply: assistantResult.reply,
    });
    return;
  }

  if (assistantResult.status === "not_configured") {
    res.status(503).json({
      success: false,
      message: "AI assistant is not configured yet",
    });
    return;
  }

  if (assistantResult.status === "rate_limited") {
    res.status(429).json({
      success: false,
      message:
        "The AI assistant has reached its limit right now. Please try again shortly.",
    });
    return;
  }

  if (assistantResult.status === "empty_response") {
    res.status(502).json({
      success: false,
      message: "The AI assistant could not generate a reply. Please try again.",
    });
    return;
  }

  res.status(502).json({
    success: false,
    message:
      "The AI assistant is unavailable right now. Please try again shortly.",
  });
};
