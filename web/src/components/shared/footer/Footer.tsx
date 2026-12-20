"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  Mail,
  MapPin,
  Phone,
  Sprout,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { getRoleSecondaryCta } from "@/lib/roles";
import { siteConfig } from "@/lib/site";

const quickLinks = [
  { href: "/", key: "home" },
  { href: "/batches", key: "batches" },
  { href: "/ai", key: "ai" },
  { href: "/about", key: "about" },
  { href: "/login", key: "login" },
] as const;

const cropCategories = [
  { key: "fruit", value: "Fruit" },
  { key: "vegetable", value: "Vegetable" },
  { key: "riceGrain", value: "Rice & Grain" },
  { key: "fish", value: "Fish" },
  { key: "honeyDairy", value: "Honey & Dairy" },
  { key: "spice", value: "Spice" },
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

const socialLinks = [
  {
    href: "https://www.facebook.com/",
    label: "Facebook",
    icon: <FacebookIcon />,
  },
  {
    href: "https://www.instagram.com/",
    label: "Instagram",
    icon: <InstagramIcon />,
  },
  {
    href: "https://x.com/",
    label: "X",
    icon: <XIcon />,
  },
];

export default function Footer() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const t = useTranslations("Footer");
  const roleCtaT = useTranslations("RoleCta");
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const roleCta = getRoleSecondaryCta(
    sessionPending ? null : (session?.user?.role ?? null),
  );

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-auto overflow-hidden border-t border-[color:var(--kh-line)] bg-[#e9f0e2] text-[#17382e] dark:bg-[#08110d] dark:text-stone-100">
      <div
        aria-hidden="true"
        className="kh-glow pointer-events-none absolute -right-32 -top-40 size-[28rem] rounded-full text-lime-300/30 dark:text-emerald-500/15"
      />
      <div
        aria-hidden="true"
        className="kh-glow pointer-events-none absolute -bottom-48 left-[22%] size-96 rounded-full text-emerald-300/25 dark:text-lime-300/[0.08]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 select-none overflow-hidden text-center text-[22vw] font-black leading-[0.72] tracking-[-0.08em] text-emerald-950/[0.035] dark:text-white/[0.022]"
      >
        KrishiHaat
      </div>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.65 }}
        className="kh-shell relative pb-6 pt-10 sm:pt-14"
      >
        <div className="relative mb-12 overflow-hidden rounded-[2rem] bg-[#0c2b20] p-6 text-white shadow-[0_30px_70px_-40px_rgba(12,43,32,0.9)] sm:p-9 lg:mb-16 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:p-11 dark:bg-[#102c21]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 kh-grid-lines opacity-60"
          />
          <div
            aria-hidden="true"
            className="kh-float pointer-events-none absolute -right-8 -top-10 hidden size-56 rounded-full border border-lime-300/20 sm:block"
          />
          <div
            aria-hidden="true"
            className="kh-float-delayed pointer-events-none absolute right-16 top-6 hidden size-28 rounded-full bg-[radial-gradient(circle,rgba(201,242,122,0.22),transparent_70%)] sm:block"
          />
          <div className="relative max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[10.5px] font-black uppercase tracking-[0.16em] text-lime-200">
              <Sprout aria-hidden="true" className="size-3.5" />
              {t("ctaLabel")}
            </span>
            <h2 className="kh-display mt-4 text-3xl font-bold sm:text-4xl">
              {t("ctaTitle")}
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-emerald-50/70">
              {t("ctaText")}
            </p>
          </div>
          <div className="relative mt-7 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0 lg:flex-col xl:flex-row">
            <Link
              href="/batches"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-lime-300 px-6 text-sm font-black text-[#0c2b20] transition hover:-translate-y-0.5 hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
            >
              {t("browse")}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            {sessionPending ? (
              <div
                role="status"
                aria-label={roleCtaT("loading")}
                className="inline-flex min-h-12 min-w-44 items-center justify-center rounded-full border border-white/20 bg-white/5 px-6"
              >
                <span className="h-4 w-28 animate-pulse rounded-full bg-white/15" />
              </div>
            ) : (
              <Link
                href={roleCta.href}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
              >
                {roleCtaT(roleCta.audience)}
                <ArrowUpRight aria-hidden="true" className="size-4 text-lime-300" />
              </Link>
            )}
          </div>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.45fr_0.75fr_1fr_1.25fr] lg:gap-8">
          <div className="max-w-sm">
            <Link
              href="/"
              className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 dark:focus-visible:outline-lime-300"
            >
              <span className="flex size-12 items-center justify-center rounded-2xl bg-[#103c2c] text-lime-200 shadow-lg shadow-emerald-950/15 transition-transform duration-300 group-hover:-rotate-6 dark:bg-lime-300 dark:text-[#0c2b20]">
                <Leaf aria-hidden="true" className="size-6" strokeWidth={2.2} />
              </span>
              <span className="leading-tight">
                <span className="block text-xl font-black tracking-[-0.03em]">
                  Krishi<span className="text-emerald-700 dark:text-lime-300">Haat</span>
                </span>
                <span className="mt-0.5 block text-[9px] font-bold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
                  From farm to home
                </span>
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
                  className="flex size-10 items-center justify-center rounded-full border border-emerald-950/10 bg-white/80 text-emerald-900 shadow-sm transition-colors hover:border-emerald-700/30 hover:bg-[#103c2c] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:border-lime-300/40 dark:hover:bg-lime-300 dark:hover:text-[#0c2b20] dark:focus-visible:outline-lime-300"
                >
                  {icon}
                </motion.a>
              ))}
            </div>
          </div>

          <nav aria-label={t("quickLinks")}>
            <h2 className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-900 dark:text-lime-200">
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
            <h2 className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-900 dark:text-lime-200">
              {t("cropCategories")}
            </h2>
            <ul className="mt-5 space-y-3">
              {cropCategories.map(({ key, value }) => (
                <li key={key}>
                  <Link
                    href={`/batches?category=${encodeURIComponent(value)}`}
                    className="text-sm font-medium text-stone-600 transition-colors hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-stone-400 dark:hover:text-lime-200 dark:focus-visible:outline-lime-300"
                  >
                    {t(key)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-[11px] font-black uppercase tracking-[0.16em] text-emerald-900 dark:text-lime-200">
              {t("contact")}
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-6 text-stone-600 dark:text-stone-400">
              {t("contactDescription")}
            </p>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${siteConfig.email}`}
                  className="inline-flex items-center gap-2 font-semibold text-emerald-800 transition-colors hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-lime-200 dark:hover:text-lime-100 dark:focus-visible:outline-lime-300"
                >
                  <Mail aria-hidden="true" className="size-4 shrink-0" />
                  {siteConfig.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
                  className="inline-flex items-center gap-2 font-semibold text-emerald-800 transition-colors hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-lime-200 dark:hover:text-lime-100 dark:focus-visible:outline-lime-300"
                >
                  <Phone aria-hidden="true" className="size-4 shrink-0" />
                  {t("phone")}
                </a>
              </li>
              <li className="flex items-start gap-2 font-medium text-stone-600 dark:text-stone-400">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-lime-300" />
                <span>{t("location")}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="relative mt-12 flex flex-col gap-3 border-t border-emerald-950/10 pt-5 text-xs font-medium text-stone-500 sm:flex-row sm:items-center sm:justify-between dark:border-white/10 dark:text-stone-500">
          <p>
            © {year} KrishiHaat. {t("copyright")}
          </p>
          <p className="inline-flex items-center gap-1.5">
            <Leaf aria-hidden="true" className="size-3.5 text-emerald-700 dark:text-lime-300" />
            {t("madeWithCare")}
          </p>
        </div>
      </motion.div>
    </footer>
  );
}
