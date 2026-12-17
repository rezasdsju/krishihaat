"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, BadgeCheck, Leaf, ShieldCheck, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  asideLabel: string;
  asideTitle: string;
  asideText: string;
  bullets: readonly string[];
  children: ReactNode;
  footer: ReactNode;
}

export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  asideLabel,
  asideTitle,
  asideText,
  bullets,
  children,
  footer,
}: AuthShellProps) {
  const reduceMotion = useReducedMotion();
  const t = useTranslations("Auth");

  return (
    <main className="relative overflow-hidden bg-[#f6f4ec] pb-16 pt-8 dark:bg-[#0b1410] sm:pb-20 lg:pb-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-10%] top-0 size-[28rem] rounded-full bg-lime-300/20 blur-[120px] dark:bg-lime-300/[0.03]"
      />
      <div className="kh-shell relative grid items-stretch gap-6 lg:grid-cols-[0.96fr_1.04fr] xl:gap-8">
        <motion.aside
          initial={reduceMotion ? false : { opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="kh-field-bg kh-noise relative hidden min-h-[40rem] flex-col justify-between overflow-hidden rounded-[2.25rem] p-8 text-white shadow-[0_36px_80px_-46px_rgba(12,43,32,0.9)] lg:flex xl:p-10"
        >
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-55" />
          <div
            aria-hidden="true"
            className="kh-float pointer-events-none absolute -right-14 top-16 size-56 rounded-full border border-lime-300/15"
          />
          <div
            aria-hidden="true"
            className="kh-float-delayed pointer-events-none absolute -bottom-16 -left-10 size-64 rounded-full bg-lime-300/10 blur-2xl"
          />

          <div className="relative">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-lime-300 text-[#0c2b20]">
                <Leaf aria-hidden="true" className="size-5" strokeWidth={2.2} />
              </span>
              <span className="text-lg font-black tracking-tight">
                Krishi<span className="text-lime-300">Haat</span>
              </span>
            </Link>

            <p className="mt-12 inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-lime-200">
              <Sparkles aria-hidden="true" className="size-3.5" />
              {asideLabel}
            </p>
            <h2 className="kh-display mt-4 max-w-md text-[clamp(2rem,3.5vw,3rem)] font-bold leading-[1.06]">
              {asideTitle}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-emerald-50/70">
              {asideText}
            </p>

            <ul className="mt-7 space-y-3">
              {bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5 text-[13px] font-medium text-emerald-50/85">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-lime-300/15 text-lime-300">
                    <BadgeCheck aria-hidden="true" className="size-3.5" />
                  </span>
                  {bullet}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mt-10 rounded-2xl border border-white/12 bg-black/15 p-4 backdrop-blur-md">
            <p className="kh-display text-lg font-bold leading-snug">
              “{t("communityQuote")}”
            </p>
            <div className="mt-3 flex items-center justify-between gap-3 text-[10.5px] font-semibold text-emerald-50/60">
              <span>{t("communityLabel")}</span>
              <span className="inline-flex items-center gap-1.5 text-lime-200">
                <ShieldCheck aria-hidden="true" className="size-3.5" />
                {t("verifiedOperators")}
              </span>
            </div>
          </div>
        </motion.aside>

        <motion.section
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="kh-card flex w-full flex-col justify-center self-center rounded-[2.25rem] p-6 sm:p-8 lg:p-10"
        >
          <div className="mb-7 flex items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-xs font-bold text-stone-500 transition hover:text-emerald-800 lg:hidden dark:text-stone-400 dark:hover:text-lime-200"
            >
              <span className="flex size-8 items-center justify-center rounded-xl bg-[#103c2c] text-lime-200">
                <Leaf aria-hidden="true" className="size-4" />
              </span>
              KrishiHaat
            </Link>
            <Link
              href="/"
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[color:var(--kh-line)] px-3.5 py-2 text-[10.5px] font-bold text-stone-500 transition hover:border-emerald-600/30 hover:text-emerald-800 dark:text-stone-400 dark:hover:text-lime-200"
            >
              {t("backHome")}
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>

          <p className="kh-eyebrow">{eyebrow}</p>
          <h1 className="kh-display mt-3 text-[clamp(2rem,4vw,2.8rem)] font-bold leading-[1.05] text-[#12362b] dark:text-stone-50">
            {title}
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-7 text-stone-500 dark:text-stone-400">
            {subtitle}
          </p>

          <div className="mt-7">{children}</div>
          <div className="mt-6 border-t border-[color:var(--kh-line)] pt-5 text-center text-xs font-medium text-stone-500 dark:text-stone-400">
            {footer}
          </div>
        </motion.section>
      </div>
    </main>
  );
}
