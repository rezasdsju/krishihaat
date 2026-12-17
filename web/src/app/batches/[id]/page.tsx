import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BatchDetailView from "@/components/batches/BatchDetailView";
import { getBatchById, MOCK_BATCHES } from "@/data/mockBatches";
import { absoluteUrl } from "@/lib/site";

type BatchPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return MOCK_BATCHES.map((batch) => ({ id: String(batch.id) }));
}

export async function generateMetadata({ params }: BatchPageProps): Promise<Metadata> {
  const { id } = await params;
  const batch = getBatchById(id);

  if (!batch) {
    return {
      title: "Harvest not found",
      description: "This harvest batch could not be found on KrishiHaat.",
    };
  }

  const description = batch.description.en;
  const url = `/batches/${batch.id}`;

  return {
    title: `${batch.title.en} — ${batch.district.en}`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${batch.title.en} | KrishiHaat`,
      description,
      url,
      type: "website",
      images: [
        {
          url: batch.image,
          width: 1200,
          height: 800,
          alt: batch.title.en,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${batch.title.en} | KrishiHaat`,
      description,
      images: [batch.image],
    },
  };
}

export default async function BatchDetailPage({ params }: BatchPageProps) {
  const { id } = await params;
  const batch = getBatchById(id);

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
        batch.stock > 0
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
