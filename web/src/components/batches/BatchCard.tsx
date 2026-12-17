"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, CalendarDays, MapPin, Sprout } from "lucide-react";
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

  return (
    <motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: index * 0.06 }}
      whileHover={reduceMotion ? undefined : { y: -8, rotateX: 1.5, rotateY: -1.5 }}
      style={{ transformStyle: "preserve-3d" }}
      className="group overflow-hidden rounded-[28px] border border-emerald-950/8 bg-white shadow-[0_18px_45px_-32px_rgba(21,78,51,0.55)] dark:border-white/10 dark:bg-[#19231d] dark:shadow-[0_18px_45px_-32px_rgba(0,0,0,0.8)]"
    >
      <div className="relative aspect-16/10 overflow-hidden bg-stone-100 dark:bg-[#202c24]">
        <Image
          src={batch.image}
          alt={batch.title[locale]}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-black text-emerald-800 shadow-sm backdrop-blur dark:bg-[#101713]/90 dark:text-lime-200">
          {batch.crop[locale]}
        </span>
      </div>

      <div className="p-5" style={{ transform: "translateZ(18px)" }}>
        <h3 className="line-clamp-1 text-xl font-black text-[#17382e] dark:text-stone-100">
          {batch.title[locale]}
        </h3>
        <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-semibold text-stone-500 dark:text-stone-400">
          <span className="inline-flex items-center gap-1.5">
            <MapPin aria-hidden="true" className="size-4 text-emerald-700 dark:text-lime-300" />
            {batch.district[locale]}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-4 text-emerald-700 dark:text-lime-300" />
            {batch.date[locale]}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sprout aria-hidden="true" className="size-4 text-emerald-700 dark:text-lime-300" />
            {batch.farm[locale]}
          </span>
          <span className="font-black text-emerald-800 dark:text-lime-300">
            {batch.stock} {t("kgAvailable")}
          </span>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4 dark:border-white/10">
          <p className="text-xl font-black text-emerald-800 dark:text-lime-300">
            ৳{batch.price}
            <span className="ml-1 text-xs font-bold text-stone-400 dark:text-stone-500">{t("perKg")}</span>
          </p>
          <Link
            href={`/batches/${batch.id}`}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-emerald-900 px-4 text-xs font-bold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-lime-300 dark:text-emerald-950 dark:hover:bg-lime-200 dark:focus-visible:outline-lime-300"
          >
            {t("viewDetails")}
            <ArrowRight aria-hidden="true" className="size-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
