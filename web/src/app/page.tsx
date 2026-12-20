import type { Metadata } from "next";
import { connection } from "next/server";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import Banner from "@/components/homepage/Banner";
import FarmerCommunitySection from "@/components/homepage/FarmerCommunitySection";
import HowKrishiHaatWorksSection from "@/components/homepage/HowKrishiHaatWorksSection";
import LatestBatchesSection from "@/components/homepage/LatestBatchesSection";
import LoadingStatus from "@/components/shared/LoadingStatus";
import { fetchBatches } from "@/lib/batches";
import { absoluteUrl, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Fresh harvests, pre-ordered straight from Bangladeshi farms",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
};

const LATEST_BATCH_LIMIT = 6;

async function loadLatestBatches() {
  try {
    const { batches, total } = await fetchBatches({
      limit: LATEST_BATCH_LIMIT,
      inStock: true,
    });

    return { batches, total, error: false as const };
  } catch (error) {
    console.error("Failed to load latest batches for homepage", error);
    return { batches: [], total: 0, error: true as const };
  }
}

async function LatestBatchesContent() {
  await connection();
  const { batches, total, error } = await loadLatestBatches();

  const homeStructuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Latest open harvest batches on KrishiHaat",
    itemListElement: batches.map((batch, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/batches/${batch.id}`),
      name: batch.title.en,
    })),
  };

  return (
    <>
      {batches.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(homeStructuredData),
          }}
        />
      )}
      <LatestBatchesSection batches={batches} total={total} error={error} />
    </>
  );
}

function LatestBatchesFallback({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <section
      aria-busy="true"
      aria-label={title}
      className="relative overflow-hidden bg-[#f6f4ec] py-16 dark:bg-[#0b1410] sm:py-20 lg:py-24"
    >
      <div className="kh-shell relative">
        <LoadingStatus title={title} text={text} className="mb-7" />
        <div className="mb-9 flex flex-col gap-6 lg:mb-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="h-6 w-28 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
            <div className="mt-4 h-12 w-full max-w-lg animate-pulse rounded-2xl bg-stone-200/70 dark:bg-white/[0.06]" />
            <div className="mt-4 h-4 w-full max-w-md animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
          </div>
          <div className="h-12 w-40 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {Array.from({ length: LATEST_BATCH_LIMIT }).map((_, index) => (
            <div
              key={index}
              className="kh-card overflow-hidden rounded-[1.75rem]"
            >
              <div className="aspect-[16/10] animate-pulse bg-stone-200/70 dark:bg-white/[0.06]" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
                <div className="h-3 w-1/2 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
                <div className="h-1.5 w-full animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
                <div className="flex items-center justify-between pt-3">
                  <div className="h-7 w-20 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
                  <div className="h-10 w-28 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function Home() {
  const t = await getTranslations("HomepageSections");

  return (
    <main>
      <Banner />
      <Suspense
        fallback={
          <LatestBatchesFallback
            title={t("loadingTitle")}
            text={t("loadingText")}
          />
        }
      >
        <LatestBatchesContent />
      </Suspense>
      <HowKrishiHaatWorksSection />
      <FarmerCommunitySection />
    </main>
  );
}
