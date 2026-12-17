import type { Metadata } from "next";
import Banner from "@/components/homepage/Banner";
import FarmerCommunitySection from "@/components/homepage/FarmerCommunitySection";
import HowKrishiHaatWorksSection from "@/components/homepage/HowKrishiHaatWorksSection";
import LatestBatchesSection from "@/components/homepage/LatestBatchesSection";
import { LATEST_BATCHES } from "@/data/mockBatches";
import { absoluteUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Fresh harvests, pre-ordered straight from Bangladeshi farms",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
};

const homeStructuredData = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Latest open harvest batches on KrishiHaat",
  itemListElement: LATEST_BATCHES.map((batch, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: absoluteUrl(`/batches/${batch.id}`),
    name: batch.title.en,
  })),
};

export default function Home() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeStructuredData) }}
      />
      <Banner />
      <LatestBatchesSection />
      <HowKrishiHaatWorksSection />
      <FarmerCommunitySection />
    </main>
  );
}
