"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, Leaf, Mail, MapPin } from "lucide-react";
import { useTranslations } from "next-intl";

const quickLinks = [
  { href: "/", key: "home" },
  { href: "/batches", key: "batches" },
  { href: "/about", key: "about" },
  { href: "/login", key: "login" },
] as const;

const cropCategories = [
  "fruit",
  "vegetable",
  "riceGrain",
  "fish",
  "honeyDairy",
] as const;

const socialLinks = [
  { href: "https://www.facebook.com/", label: "Facebook", icon: <FacebookIcon /> },
  { href: "https://www.instagram.com/", label: "Instagram", icon: <InstagramIcon /> },
] as const;

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M13.5 21v-8.2h2.76l.41-3.2H13.5V7.56c0-.93.26-1.56 1.59-1.56h1.7V3.14c-.29-.04-1.3-.14-2.47-.14-2.45 0-4.12 1.49-4.12 4.23V9.6H7.43v3.2h2.77V21h3.3Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
      className="size-4"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-4">
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.59l5.24 6.93zm-1.29 20.52h2.04L6.43 3.29H4.24z" />
    </svg>
  );
}

export default function Footer() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const t = useTranslations("Footer");

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-emerald-950/10 bg-[#eef4e9] text-[#17382e] dark:border-white/10 dark:bg-[#0b1510] dark:text-stone-100">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-28 -top-32 size-96 rounded-full bg-lime-300/20 blur-3xl dark:bg-emerald-500/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-[28%] size-80 rounded-full bg-emerald-300/15 blur-3xl dark:bg-lime-300/[0.06]"
      />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.6 }}
        className="relative mx-auto max-w-7xl px-4 pb-6 pt-12 sm:px-6 sm:pt-16 lg:px-8"
      >
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_1fr_1.2fr] lg:gap-8">
          <div className="max-w-sm">
            <Link
              href="/"
              className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 dark:focus-visible:outline-lime-300"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-800 text-lime-200 shadow-lg shadow-emerald-950/15 transition-transform group-hover:-rotate-6 dark:bg-lime-300 dark:text-emerald-950">
                <Leaf aria-hidden="true" className="size-6" strokeWidth={2.2} />
              </span>
              <span className="text-xl font-black tracking-tight">
                Krishi<span className="text-emerald-700 dark:text-lime-300">Haat</span>
              </span>
            </Link>
            <p className="mt-5 text-sm leading-7 text-stone-600 dark:text-stone-400">
              {t("tagline")}
            </p>
            <div className="mt-6 flex items-center gap-2">
              {socialLinks.map(({ href, label, icon }) => (
                <motion.a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  whileHover={reduceMotion ? undefined : { y: -3, rotate: -5 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                  className="flex size-10 items-center justify-center rounded-full border border-emerald-950/10 bg-white/80 text-emerald-900 shadow-sm transition-colors hover:border-emerald-700/30 hover:bg-emerald-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-lime-300/40 dark:hover:bg-lime-300 dark:hover:text-emerald-950 dark:focus-visible:outline-lime-300"
                >
                  {icon}
                </motion.a>
              ))}
              <motion.a
                href="https://x.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                whileHover={reduceMotion ? undefined : { y: -3, rotate: 5 }}
                whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                className="flex size-10 items-center justify-center rounded-full border border-emerald-950/10 bg-white/80 text-emerald-900 shadow-sm transition-colors hover:border-emerald-700/30 hover:bg-emerald-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-lime-300/40 dark:hover:bg-lime-300 dark:hover:text-emerald-950 dark:focus-visible:outline-lime-300"
              >
                <XIcon />
              </motion.a>
            </div>
          </div>

          <nav aria-label={t("quickLinks")}>
            <h2 className="text-sm font-black uppercase tracking-[0.14em] text-emerald-900 dark:text-lime-200">
              {t("quickLinks")}
            </h2>
            <ul className="mt-5 space-y-3">
              {quickLinks.map(({ href, key }) => (
                <li key={key}>
                  <Link
                    href={href}
                    className="group inline-flex items-center gap-1 text-sm font-medium text-stone-600 transition-colors hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-stone-400 dark:hover:text-lime-200 dark:focus-visible:outline-lime-300"
                  >
                    {t(key)}
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3 -translate-y-0.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-100"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-black uppercase tracking-[0.14em] text-emerald-900 dark:text-lime-200">
              {t("cropCategories")}
            </h2>
            <ul className="mt-5 space-y-3">
              {cropCategories.map((category) => (
                <li key={category}>
                  <Link
                    href="/batches"
                    className="text-sm font-medium text-stone-600 transition-colors hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-stone-400 dark:hover:text-lime-200 dark:focus-visible:outline-lime-300"
                  >
                    {t(category)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-black uppercase tracking-[0.14em] text-emerald-900 dark:text-lime-200">
              {t("contact")}
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-6 text-stone-600 dark:text-stone-400">
              {t("contactDescription")}
            </p>
            <a
              href="mailto:hello@krishihaat.com"
              className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-emerald-800 transition-colors hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-lime-200 dark:hover:text-lime-100 dark:focus-visible:outline-lime-300"
            >
              <Mail aria-hidden="true" className="size-4" />
              hello@krishihaat.com
            </a>
            <p className="mt-3 flex items-center gap-2 text-sm font-medium text-stone-600 dark:text-stone-400">
              <MapPin aria-hidden="true" className="size-4 text-emerald-700 dark:text-lime-300" />
              {t("location")}
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-emerald-950/10 pt-5 text-xs font-medium text-stone-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-stone-500">
          <p>
            © {year} KrishiHaat. {t("copyright")}
          </p>
          <p>{t("madeWithCare")}</p>
        </div>
      </motion.div>
    </footer>
  );
}
