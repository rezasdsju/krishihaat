"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Leaf, Menu, Sparkles, X } from "lucide-react";
import { useTranslations } from "next-intl";
import LanguageToggle from "@/components/preferences/LanguageToggle";
import ThemeToggle from "@/components/preferences/ThemeToggle";

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const t = useTranslations("Navbar");
  const announcements = [
    t("announcement1"),
    t("announcement2"),
    t("announcement3"),
  ];

  const links = [
    { href: "/", label: t("home") },
    { href: "/batches", label: t("batches") },
    { href: "/ai", label: t("ai"), icon: Sparkles },
    { href: "/about", label: t("about") },
  ];

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-950/10 bg-white/95 shadow-[0_8px_30px_-24px_rgba(6,78,59,0.35)] backdrop-blur-xl dark:border-white/10 dark:bg-[#101713]/95">
      <div className="bg-emerald-950 text-emerald-50">
        <div className="mx-auto flex min-h-8 max-w-2xl items-center gap-2 px-4 text-[11px] font-medium tracking-wide sm:text-xs">
          <Leaf aria-hidden="true" className="size-3.5 shrink-0 text-lime-300" />
          <div className="announcement-marquee min-w-0 flex-1" aria-label={announcements.join(" ")}>
            <div className="announcement-marquee-track">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  aria-hidden={copy === 1}
                  className="flex shrink-0 items-center whitespace-nowrap"
                >
                  {announcements.map((announcement, index) => (
                    <span key={announcement} className="flex items-center">
                      <span className="pr-6">{announcement}</span>
                      {index < announcements.length - 1 && (
                        <span aria-hidden="true" className="pr-6 text-lime-300">
                          •
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <nav
        aria-label="Main navigation"
        className="mx-auto flex min-h-19 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-800 text-lime-200 shadow-sm transition-transform group-hover:-rotate-6">
            <Leaf aria-hidden="true" className="size-6" strokeWidth={2.2} />
          </span>
          <span className="leading-tight">
            <span className="block text-[19px] font-extrabold tracking-tight text-emerald-950 dark:text-white">
              Krishi<span className="text-emerald-700">Haat</span>
            </span>
            <span className="hidden text-[10px] font-medium tracking-[0.12em] text-stone-500 sm:block dark:text-stone-400">
              {t("brandTagline")}
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 rounded-full border border-stone-200/80 bg-stone-50/80 p-1 xl:flex">
          {links.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);

            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[13px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
                  active
                    ? "bg-white text-emerald-900 shadow-sm ring-1 ring-stone-200/80"
                    : "text-stone-600 hover:bg-white hover:text-emerald-800"
                }`}
              >
                {Icon && <Icon aria-hidden="true" className="size-3.5 text-emerald-700" />}
                {label}
              </Link>
            );
          })}
        </div>

        <div className="hidden shrink-0 items-center gap-2 xl:flex">
          <LanguageToggle />
          <ThemeToggle />
          <Link
            href="/login"
            className="rounded-full px-4 py-2.5 text-[13px] font-semibold text-stone-700 transition-colors hover:bg-stone-100 hover:text-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-lime-200"
          >
            {t("login")}
          </Link>
          <Link
            href="/register"
            className="group inline-flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-[13px] font-semibold text-white shadow-sm transition-all hover:bg-emerald-900 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            {t("register")}
            <ArrowUpRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <LanguageToggle />
          <ThemeToggle />
          <button
          type="button"
          aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="flex size-11 items-center justify-center rounded-xl border border-stone-200 text-emerald-950 transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-white/10 dark:text-white dark:hover:bg-white/10 xl:hidden"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-stone-200 bg-white px-4 pb-5 pt-3 shadow-lg sm:px-6 xl:hidden dark:border-white/10 dark:bg-[#101713]"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);

              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-12 items-center justify-between rounded-xl px-4 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-emerald-50 text-emerald-900"
                      : "text-stone-700 hover:bg-stone-50 hover:text-emerald-900"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {Icon && <Icon aria-hidden="true" className="size-4 text-emerald-700" />}
                    {label}
                  </span>
                  {active && <span className="size-1.5 rounded-full bg-emerald-700" />}
                </Link>
              );
            })}
            <div className="mt-2 grid grid-cols-2 gap-2 border-t border-stone-200 pt-4">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center justify-center rounded-full border border-stone-200 px-4 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                {t("login")}
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-emerald-800 px-4 text-sm font-semibold text-white transition-colors hover:bg-emerald-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                {t("register")}
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}