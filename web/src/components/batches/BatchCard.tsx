"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
  Sprout,
  Users,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Batch } from "@/types/batch";

interface BatchCardProps {
  batch: Batch;
  index?: number;
}

export default function BatchCard({ batch, index = 0 }: BatchCardProps) {
  const locale = useLocale() === "bn" ? "bn" : "en";
  const reduceMotion = useReducedMotion();
  const t = useTranslations("BatchCard");
  const soldOut = batch.stock <= 0;
  const stockPercent = Math.max(
    4,
    Math.min(100, Math.round((batch.stock / Math.max(batch.totalKg, 1)) * 100)),
  );

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 34, rotateX: 6 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay: index * 0.07, ease: [0.22, 1, 0.36, 1] }}
      whileHover={
        reduceMotion ? undefined : { y: -8, rotateX: 1.2, rotateY: index % 2 ? -1.2 : 1.2 }
      }
      style={{ transformStyle: "preserve-3d" }}
      className="group kh-card kh-lift flex h-full flex-col overflow-hidden rounded-[1.75rem] [perspective:1000px]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-stone-200 dark:bg-[#1a2921]">
        <Image
          src={batch.image}
          alt={batch.title[locale]}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className={`object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07] ${
            soldOut ? "grayscale-[0.55]" : ""
          }`}
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#04120c]/55 via-transparent to-black/10 opacity-80" />

        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <span className="rounded-full border border-white/25 bg-white/90 px-3 py-1.5 text-[10.5px] font-black uppercase tracking-[0.08em] text-[#103c2c] shadow-sm backdrop-blur-md dark:bg-[#0d1a13]/90 dark:text-lime-200">
            {batch.crop[locale]}
          </span>
          {soldOut ? (
            <span className="rounded-full bg-rose-600 px-3 py-1.5 text-[10.5px] font-black uppercase tracking-[0.08em] text-white shadow-lg">
              {t("soldOut")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1.5 text-[10.5px] font-bold text-white shadow-sm backdrop-blur-md">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime-300 opacity-70" />
                <span className="relative inline-flex size-1.5 rounded-full bg-lime-300" />
              </span>
              {t("openNow")}
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-2.5 py-1 text-[10.5px] font-semibold text-white/90 backdrop-blur-md">
          <CalendarDays aria-hidden="true" className="size-3.5 text-lime-300" />
          {batch.date[locale]}
        </div>
      </div>

      <div
        className="flex flex-1 flex-col p-5"
        style={{ transform: "translateZ(18px)" }}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="kh-display text-[1.3rem] font-bold leading-snug text-[#12362b] dark:text-stone-50">
            {batch.title[locale]}
          </h3>
          <span
            aria-hidden="true"
            className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border border-[color:var(--kh-line)] text-emerald-700 opacity-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-lime-300"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-3.5 text-emerald-700 dark:text-lime-300" />
            {batch.district[locale]}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users aria-hidden="true" className="size-3.5 text-emerald-700 dark:text-lime-300" />
            {batch.farm[locale]}
          </span>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="text-emerald-800 dark:text-lime-200">
              {batch.stock} {t("kgAvailable")}
            </span>
            <span className="text-stone-400 dark:text-stone-500">
              {Math.round((batch.stock / Math.max(batch.totalKg, 1)) * 100)}%
            </span>
          </div>
          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-100 dark:bg-white/8">
            <motion.div
              initial={
                reduceMotion ? false : { clipPath: "inset(0 100% 0 0)" }
              }
              whileInView={{ clipPath: "inset(0 0% 0 0)" }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.2 + index * 0.05, ease: "easeOut" }}
              style={{ width: `${stockPercent}%` }}
              className={`h-full rounded-full ${
                soldOut
                  ? "bg-rose-400"
                  : "bg-linear-to-r from-emerald-600 to-lime-400"
              }`}
            />
          </div>
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[color:var(--kh-line)] pt-4">
          <div>
            <p className="flex items-baseline gap-1 text-2xl font-black tracking-tight text-[#12362b] dark:text-lime-300">
              ৳{batch.price}
              <span className="text-[11px] font-bold text-stone-400 dark:text-stone-500">
                {t("perKg")}
              </span>
            </p>
            <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-stone-400 dark:text-stone-500">
              <Sprout aria-hidden="true" className="size-3 text-emerald-700 dark:text-lime-300" />
              {batch.category[locale]}
            </p>
          </div>

          {soldOut ? (
            <button
              type="button"
              disabled
              className="inline-flex min-h-10 cursor-not-allowed items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-4 text-xs font-bold text-stone-400 dark:border-white/10 dark:bg-white/5 dark:text-stone-500"
            >
              {t("soldOut")}
            </button>
          ) : (
            <Link
              href={`/batches/${batch.id}`}
              className="group/btn inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#103c2c] px-4 text-xs font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#18573f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-lime-300 dark:text-[#0c2b20] dark:hover:bg-lime-200 dark:focus-visible:outline-lime-300"
            >
              {t("viewDetails")}
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
              />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
