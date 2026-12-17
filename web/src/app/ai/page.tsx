import type { Metadata } from "next";
import AiGuideChat from "@/components/ai/AiGuideChat";

export const metadata: Metadata = {
  title: "AI Harvest Guide",
  description:
    "Ask the KrishiHaat AI harvest guide about seasonal crops, open harvest batches, districts, budgets and how farm-to-home pre-orders work.",
  alternates: { canonical: "/ai" },
  openGraph: {
    title: "AI Harvest Guide | KrishiHaat",
    description:
      "A helpful harvest assistant grounded in KrishiHaat's open batches and crop data.",
    url: "/ai",
  },
};

export default function AiAssistantPage() {
  return (
    <main>
      <AiGuideChat />
    </main>
  );
}
