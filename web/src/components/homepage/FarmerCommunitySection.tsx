"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { CheckCircle2, Users } from "lucide-react";
import { useTranslations } from "next-intl";

export default function FarmerCommunitySection() {
  const reduceMotion = useReducedMotion();
  const t = useTranslations("HomepageSections");

  return (
    <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.7 }}
        className="relative mx-auto grid max-w-7xl overflow-hidden rounded-[32px] bg-[#12362b] shadow-[0_24px_70px_-40px_rgba(18,54,43,0.65)] dark:bg-[#0d241a] dark:shadow-[0_24px_70px_-35px_rgba(0,0,0,0.95)] lg:grid-cols-[1.08fr_0.92fr]"
      >
        <div
          aria-hidden="true"
          className="absolute -left-20 -top-20 size-72 rounded-full bg-lime-300/10 blur-2xl"
        />
        <div className="relative z-10 p-7 text-white sm:p-10 lg:p-14">
          <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-2 text-xs font-bold text-lime-200">
            <Users aria-hidden="true" className="size-4" />
            {t("communityLabel")}
          </span>
          <h2 className="mt-6 max-w-xl text-3xl font-black tracking-tight sm:text-4xl">
            {t("communityTitle")}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-emerald-50/75 sm:text-base">
            {t("communityText")}
          </p>
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              ["250+", t("farms")],
              ["1.2K", t("buyers")],
              ["18+", t("districts")],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-2xl border border-white/10 bg-white/6 p-3 sm:p-4"
              >
                <strong className="block text-xl text-lime-300 sm:text-2xl">{value}</strong>
                <span className="mt-1 block text-[10px] font-bold text-emerald-50/70 sm:text-xs">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-h-72 overflow-hidden lg:min-h-107.5">
          <Image
            src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=85"
            alt={t("communityImageAlt")}
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-[#12362b]/45 to-transparent lg:bg-linear-to-t" />
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-5 right-5 flex items-center gap-3 rounded-2xl bg-white/95 p-3 text-[#17382e] shadow-xl backdrop-blur dark:bg-[#17231b]/95 dark:text-stone-100 dark:ring-1 dark:ring-white/10"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-lime-100 text-emerald-800 dark:bg-lime-300/15 dark:text-lime-300">
              <CheckCircle2 aria-hidden="true" className="size-5" />
            </span>
            <span className="pr-2">
              <strong className="block text-xs sm:text-sm">{t("fairTrade")}</strong>
              <span className="text-[10px] text-stone-500 dark:text-stone-400">{t("farmFirst")}</span>
            </span>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
