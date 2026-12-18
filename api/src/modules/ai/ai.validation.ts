import { z } from "zod";

export const harvestAssistantSchema = z.object({
  message: z.string().trim().min(2).max(600),
});

export type HarvestAssistantInput = z.infer<typeof harvestAssistantSchema>;
