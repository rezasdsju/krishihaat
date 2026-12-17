import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: "KrishiHaat",
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#f6f4ec",
    theme_color: "#0c2b20",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
