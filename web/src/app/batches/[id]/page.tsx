import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { cache, Suspense } from "react";
import BatchDetailView from "@/components/batches/BatchDetailView";
import LoadingStatus from "@/components/shared/LoadingStatus";
import { fetchBatchById } from "@/lib/batches";
import { absoluteUrl } from "@/lib/site";

type BatchPageProps = {
  params: Promise<{ id: string }>;
};

const getBatch = cache((id: string) => fetchBatchById(id));

export async function generateMetadata({
  params,
}: BatchPageProps): Promise<Metadata> {
  const { id } = await params;
  const batch = await getBatch(id);

  if (!batch) {
    return {
      title: "Harvest not found",
      description: "This harvest batch could not be found on KrishiHaat.",
    };
  }

  const title = batch.title.en;
  const description = batch.description.en;
  const url = `/batches/${batch.id}`;

  return {
    title: `${title} — ${batch.district.en}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | KrishiHaat`,
      description,
      url,
      type: "website",
      images: [
        {
          url: batch.image,
          width: 1200,
          height: 800,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | KrishiHaat`,
      description,
      images: [batch.image],
    },
  };
}

async function BatchDetailContent({ params }: BatchPageProps) {
  const { id } = await params;
  const batch = await getBatch(id);

  if (!batch) {
    notFound();
  }

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: batch.title.en,
    description: batch.description.en,
    image: [batch.image],
    category: batch.category.en,
    brand: { "@type": "Brand", name: "KrishiHaat" },
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/batches/${batch.id}`),
      priceCurrency: "BDT",
      price: batch.price,
      availability:
        batch.status === "open" && batch.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/SoldOut",
      seller: {
        "@type": "Organization",
        name: batch.farm.en,
      },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <BatchDetailView batch={batch} />
    </>
  );
}

function BatchDetailFallback({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return (
    <main
      aria-busy="true"
      aria-label={title}
      className="relative overflow-hidden bg-[#f6f4ec] pb-16 pt-6 dark:bg-[#0b1410] sm:pb-20 lg:pb-24"
    >
      <div className="kh-shell">
        <LoadingStatus title={title} text={text} className="mb-6" />
        <div className="h-9 w-36 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.12fr_0.88fr] xl:gap-12">
          <div>
            <div className="aspect-[16/10] animate-pulse rounded-[2rem] bg-stone-200/70 dark:bg-white/[0.06]" />
            <div className="mt-7 space-y-4">
              <div className="h-3 w-28 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
              <div className="h-12 w-4/5 animate-pulse rounded-2xl bg-stone-200/70 dark:bg-white/[0.06]" />
              <div className="h-4 w-1/2 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
              <div className="h-4 w-full animate-pulse rounded-full bg-stone-200/50 dark:bg-white/[0.04]" />
            </div>
          </div>
          <div className="kh-card h-[30rem] animate-pulse rounded-[2rem]" />
        </div>
      </div>
    </main>
  );
}

export default async function BatchDetailPage({ params }: BatchPageProps) {
  const t = await getTranslations("BatchDetail");

  return (
    <Suspense
      fallback={
        <BatchDetailFallback
          title={t("loadingTitle")}
          text={t("loadingText")}
        />
      }
    >
      <BatchDetailContent params={params} />
    </Suspense>
  );
}
