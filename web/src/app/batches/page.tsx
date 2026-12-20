import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import BatchesExplorer from "@/components/batches/BatchesExplorer";
import LoadingStatus from "@/components/shared/LoadingStatus";

export const metadata: Metadata = {
  title: "Harvest Batches",
  description:
    "Browse open harvest batches from verified Bangladeshi farms. Search by crop, filter by district and sort by price or harvest date before you pre-order.",
  alternates: { canonical: "/batches" },
  openGraph: {
    title: "Harvest Batches | KrishiHaat",
    description:
      "Reserve upcoming harvests directly from verified farms across Bangladesh.",
    url: "/batches",
  },
};

function ExplorerFallback({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <div aria-busy="true" aria-label={title}>
      <div className="kh-field-bg relative overflow-hidden py-14 text-white sm:py-16 lg:py-20">
        <div className="kh-shell">
          <LoadingStatus
            title={title}
            text={text}
            tone="dark"
            className="mb-8"
          />
          <div className="h-7 w-40 animate-pulse rounded-full bg-white/10" />
          <div className="mt-5 h-14 w-full max-w-2xl animate-pulse rounded-2xl bg-white/10" />
          <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded-full bg-white/[0.07]" />
          <div className="mt-2 h-4 w-2/3 max-w-md animate-pulse rounded-full bg-white/[0.07]" />
        </div>
      </div>
      <div className="bg-[#f6f4ec] pb-20 dark:bg-[#0b1410]">
        <div className="kh-shell">
          <div className="kh-card -mt-7 h-32 animate-pulse rounded-[1.75rem]" />
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {Array.from({ length: 6 }).map((_, index) => (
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
      </div>
    </div>
  );
}

export default async function BatchesPage() {
  const t = await getTranslations("BatchesPage");

  return (
    <main>
      <Suspense
        fallback={
          <ExplorerFallback
            title={t("loadingTitle")}
            text={t("loadingText")}
          />
        }
      >
        <BatchesExplorer />
      </Suspense>
    </main>
  );
}
