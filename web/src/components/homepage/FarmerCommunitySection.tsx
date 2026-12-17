"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  BadgeCheck,
  CheckCircle2,
  Handshake,
  Leaf,
  Quote,
  ScanSearch,
  Star,
  Users,
} from "lucide-react";
import { useTranslations } from "next-intl";

export default function FarmerCommunitySection() {
  const reduceMotion = useReducedMotion();
  const t = useTranslations("HomepageSections");

  const benefits = [
    { icon: Handshake, title: t("benefit1Title"), text: t("benefit1Text") },
    { icon: ScanSearch, title: t("benefit2Title"), text: t("benefit2Text") },
    { icon: BadgeCheck, title: t("benefit3Title"), text: t("benefit3Text") },
  ];

  const stats = [
    { value: "250+", label: t("farms") },
    { value: "1.2K", label: t("buyers") },
    { value: "18+", label: t("districts") },
  ];

  return (
    <section className="relative overflow-hidden bg-[#f6f4ec] px-0 py-16 dark:bg-[#0b1410] sm:py-20 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-8%] top-1/4 size-96 rounded-full bg-amber-200/25 blur-[110px] dark:bg-amber-300/[0.03]"
      />
      <div className="kh-shell">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="kh-noise relative grid overflow-hidden rounded-[2rem] bg-[#0c2b20] shadow-[0_40px_90px_-48px_rgba(10,43,31,0.75)] sm:rounded-[2.5rem] lg:grid-cols-[1.06fr_0.94fr] dark:bg-[#0d241a]"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-50" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-lime-300/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-1/3 size-80 rounded-full bg-emerald-400/10 blur-3xl"
          />

          <div className="relative z-10 p-6 text-white sm:p-9 lg:p-12 xl:p-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[10.5px] font-black uppercase tracking-[0.14em] text-lime-200">
              <Leaf aria-hidden="true" className="size-3.5" />
              {t("communityLabel")}
            </span>

            <h2 className="kh-display mt-5 max-w-xl text-[clamp(2rem,3.8vw,3.15rem)] font-bold leading-[1.08]">
              {t("communityTitle")}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-emerald-50/72 sm:text-[15px]">
              {t("communityText")}
            </p>

            <ul className="mt-7 space-y-3">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <motion.li
                    key={benefit.title}
                    initial={reduceMotion ? false : { opacity: 0, x: -18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.5, delay: 0.12 + index * 0.1 }}
                    className="group flex gap-3.5 rounded-2xl border border-white/8 bg-white/[0.045] p-3.5 backdrop-blur-sm transition-colors hover:border-lime-300/25 hover:bg-white/[0.075]"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-lime-300/15 text-lime-200 transition-transform duration-300 group-hover:-rotate-6 dark:bg-lime-300/10">
                      <Icon aria-hidden="true" className="size-4.5" />
                    </span>
                    <span>
                      <strong className="block text-sm font-bold text-white">
                        {benefit.title}
                      </strong>
                      <span className="mt-1 block text-xs leading-5.5 text-emerald-50/65">
                        {benefit.text}
                      </span>
                    </span>
                  </motion.li>
                );
              })}
            </ul>

            <div className="mt-8 grid grid-cols-3 gap-2.5 sm:gap-3">
              {stats.map(({ value, label }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-black/15 p-3 backdrop-blur-md sm:p-4"
                >
                  <strong className="kh-display block text-2xl font-bold text-lime-300 sm:text-[1.75rem]">
                    {value}
                  </strong>
                  <span className="mt-1 block text-[10px] font-bold uppercase tracking-[0.08em] text-emerald-50/60 sm:text-[10.5px]">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative min-h-[24rem] overflow-hidden sm:min-h-[28rem] lg:min-h-[38rem]">
            <Image
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1400&q=85"
              alt={t("communityImageAlt")}
              fill
              sizes="(max-width: 1024px) 100vw, 44vw"
              className="object-cover transition-transform duration-[1.4s] ease-out hover:scale-105"
            />
            <div className="absolute inset-0 bg-linear-to-t from-[#07170f]/85 via-[#07170f]/15 to-transparent lg:bg-linear-to-r lg:from-[#0c2b20]/75 lg:via-transparent lg:to-transparent" />

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-4 top-4 z-10 flex items-center gap-2.5 rounded-2xl border border-white/20 bg-white/90 px-3.5 py-2.5 text-[#103c2c] shadow-xl backdrop-blur-md sm:right-6 sm:top-6 dark:bg-[#12231a]/90 dark:text-lime-100 dark:ring-1 dark:ring-white/10"
            >
              <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-lime-300/15 dark:text-lime-300">
                <CheckCircle2 aria-hidden="true" className="size-4.5" />
              </span>
              <span>
                <strong className="block text-[11.5px] font-black">{t("fairTrade")}</strong>
                <span className="block text-[10px] font-medium text-stone-500 dark:text-stone-400">
                  {t("farmFirst")}
                </span>
              </span>
            </motion.div>

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, 7, 0] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              className="absolute left-4 top-[34%] z-10 hidden items-center gap-3 rounded-2xl border border-white/15 bg-black/30 p-3 text-white shadow-xl backdrop-blur-xl sm:flex lg:left-[-2rem]"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-lime-300 text-[#0c2b20]">
                <ScanSearch aria-hidden="true" className="size-4.5" />
              </span>
              <span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-lime-200">
                  {t("traceability")}
                </span>
                <strong className="block text-xs font-black">{t("traceabilityValue")}</strong>
              </span>
            </motion.div>

            <motion.figure
              initial={reduceMotion ? false : { opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.25 }}
              className="absolute inset-x-4 bottom-4 z-10 rounded-2xl border border-white/20 bg-[#081b13]/70 p-4 text-white shadow-2xl backdrop-blur-xl sm:inset-x-6 sm:bottom-6 sm:p-5"
            >
              <div className="flex items-start gap-3">
                <Quote aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-lime-300" />
                <div>
                  <blockquote className="text-[12.5px] leading-6 text-emerald-50/90 sm:text-[13px]">
                    {t("testimonialQuote")}
                  </blockquote>
                  <figcaption className="mt-3 flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2.5">
                      <span className="flex size-8 items-center justify-center rounded-full bg-lime-300 text-xs font-black text-[#0c2b20]">
                        FR
                      </span>
                      <span>
                        <strong className="block text-xs font-bold">{t("testimonialName")}</strong>
                        <span className="block text-[10px] text-emerald-50/60">
                          {t("testimonialRole")}
                        </span>
                      </span>
                    </span>
                    <span className="flex items-center gap-0.5 text-amber-300" aria-label="5 star rating">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} aria-hidden="true" className="size-3 fill-current" />
                      ))}
                    </span>
                  </figcaption>
                </div>
              </div>
            </motion.figure>

            <div className="pointer-events-none absolute bottom-4 right-4 z-20 hidden items-center gap-1.5 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] font-bold text-lime-200 backdrop-blur-md xl:flex">
              <Users aria-hidden="true" className="size-3.5" />
              Grown by real people
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
