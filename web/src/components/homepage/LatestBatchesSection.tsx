"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import BatchCard from "@/components/batches/BatchCard";
import { MOCK_BATCHES } from "@/data/mockBatches";

export default function LatestBatchesSection() {
  const reduceMotion = useReducedMotion();
  const t = useTranslations("HomepageSections");

  return (
    <section className="bg-[#f7f8f2] px-4 py-16 dark:bg-[#101713] sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65 }}
          className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between"
        >
          <div>
            <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-lime-300">
              {t("freshDrops")}
            </p>
            <h2 className="max-w-xl text-3xl font-black tracking-tight text-[#12362b] dark:text-stone-50 sm:text-4xl lg:text-[44px]">
              {t("latestTitle")}
            </h2>
          </div>
          <Link
            href="/batches"
            className="group inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-emerald-900/15 bg-white px-5 text-sm font-bold text-emerald-900 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/40 dark:border-white/10 dark:bg-[#1a261f] dark:text-lime-200 dark:hover:border-lime-300/40 dark:hover:bg-[#223229] sm:self-auto"
          >
            {t("viewAll")}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MOCK_BATCHES.map((batch, index) => (
            <BatchCard key={batch.id} batch={batch} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
