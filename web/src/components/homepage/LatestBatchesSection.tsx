"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  PackageOpen,
  RotateCcw,
  Sparkles,
  Sprout,
} from "lucide-react";
import { useTranslations } from "next-intl";
import BatchCard from "@/components/batches/BatchCard";
import type { Batch } from "@/types/batch";

interface LatestBatchesSectionProps {
  batches: Batch[];
  total: number;
  error?: boolean;
}

export default function LatestBatchesSection({
  batches,
  total,
  error = false,
}: LatestBatchesSectionProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const t = useTranslations("HomepageSections");

  return (
    <section
      id="latest-harvests"
      className="relative overflow-hidden bg-[#f6f4ec] py-16 dark:bg-[#0b1410] sm:py-20 lg:py-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-10%] top-10 size-[26rem] rounded-full bg-lime-300/20 blur-[110px] dark:bg-lime-300/[0.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-[-8%] bottom-0 size-80 rounded-full bg-amber-200/20 blur-[100px] dark:bg-amber-300/[0.03]"
      />

      <div className="kh-shell relative">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-9 flex flex-col gap-6 lg:mb-12 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <p className="kh-eyebrow">{t("freshDrops")}</p>
              {!error && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-950/10 bg-white/70 px-3 py-1.5 text-[10.5px] font-bold text-emerald-800 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-lime-200">
                  <span className="relative flex size-1.5">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
                  </span>
                  {t("harvestsCount", { count: total })}
                </span>
              )}
            </div>
            <h2 className="kh-display text-[clamp(2.1rem,4.5vw,3.5rem)] font-bold text-[#12362b] dark:text-stone-50">
              {t("latestTitle")}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-stone-600 sm:text-[15px] dark:text-stone-400">
              {t("batchSubtitle")}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center lg:shrink-0">
            <span className="hidden items-center gap-2 rounded-full border border-[color:var(--kh-line)] bg-white/60 px-4 py-3 text-xs font-bold text-stone-600 backdrop-blur lg:inline-flex dark:bg-white/[0.04] dark:text-stone-300">
              <Sprout aria-hidden="true" className="size-4 text-emerald-700 dark:text-lime-300" />
              {t("liveNow")}
            </span>
            <Link
              href="/batches"
              className="group kh-btn-primary w-full text-sm sm:w-auto"
            >
              {t("viewAll")}
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </motion.div>

        <div className="mb-7 flex items-center gap-3">
          <span className="flex items-center gap-2 rounded-full border border-amber-600/15 bg-amber-100/60 px-3 py-1.5 text-[10.5px] font-black uppercase tracking-[0.1em] text-amber-800 dark:border-amber-300/15 dark:bg-amber-300/10 dark:text-amber-200">
            <Sparkles aria-hidden="true" className="size-3.5" />
            {t("verifiedOnly")}
          </span>
          <span className="h-px flex-1 bg-linear-to-r from-[color:var(--kh-line)] to-transparent" />
          <span className="hidden text-[10.5px] font-bold uppercase tracking-[0.14em] text-stone-400 sm:block dark:text-stone-500">
            {t("harvestedToOrder")}
          </span>
        </div>

        {error ? (
          <motion.div
            role="alert"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="kh-card flex flex-col items-center rounded-[2rem] px-6 py-14 text-center"
          >
            <div className="relative mb-5 flex size-20 items-center justify-center rounded-[1.5rem] bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300">
              <PackageOpen aria-hidden="true" className="size-9" />
            </div>
            <h3 className="kh-display text-2xl font-bold text-[color:var(--kh-ink)]">
              {t("errorTitle")}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-stone-500 dark:text-stone-400">
              {t("errorText")}
            </p>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="kh-btn-primary mt-6"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              {t("retry")}
            </button>
          </motion.div>
        ) : batches.length === 0 ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            className="kh-card flex flex-col items-center rounded-[2rem] px-6 py-14 text-center"
          >
            <div className="relative mb-5 flex size-20 items-center justify-center rounded-[1.5rem] bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
              <PackageOpen aria-hidden="true" className="size-9" />
            </div>
            <h3 className="kh-display text-2xl font-bold text-[color:var(--kh-ink)]">
              {t("emptyTitle")}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-6 text-stone-500 dark:text-stone-400">
              {t("emptyText")}
            </p>
            <Link href="/batches" className="kh-btn-primary mt-6">
              {t("viewAll")}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {batches.map((batch, index) => (
              <BatchCard key={batch.id} batch={batch} index={index} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
