import type { MetadataRoute } from "next";
import { MOCK_BATCHES } from "@/data/mockBatches";
import { siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes = ["", "/batches", "/about", "/ai", "/login", "/register"].map(
    (path) => ({
      url: `${siteConfig.url}${path}`,
      lastModified: now,
      changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "" ? 1 : path === "/batches" ? 0.9 : 0.7,
    }),
  );

  const batchRoutes = MOCK_BATCHES.filter((batch) => batch.status === "open").map(
    (batch) => ({
      url: `${siteConfig.url}/batches/${batch.id}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: batch.stock > 0 ? 0.8 : 0.4,
    }),
  );

  return [...staticRoutes, ...batchRoutes];
}
