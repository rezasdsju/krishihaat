"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  LayoutDashboard,
  Leaf,
  Menu,
  Sparkles,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import LanguageToggle from "@/components/preferences/LanguageToggle";
import ThemeToggle from "@/components/preferences/ThemeToggle";
import { authClient } from "@/lib/auth-client";
import { getDashboardHomePath } from "@/lib/roles";
import UserAccountMenu from "@/components/shared/navbar/UserAccountMenu";

interface NavItem {
  href: string;
  key: "home" | "batches" | "ai" | "about" | "dashboard";
  icon: typeof Leaf;
}

const BASE_NAV_ITEMS: NavItem[] = [
  { href: "/", key: "home", icon: Leaf },
  { href: "/batches", key: "batches", icon: Leaf },
  { href: "/ai", key: "ai", icon: Sparkles },
  { href: "/about", key: "about", icon: Leaf },
];

function getNavItems(role?: string | null): NavItem[] {
  const [home, ...rest] = BASE_NAV_ITEMS;
  const items: NavItem[] = [home];

  if (role) {
    items.push({
      href: getDashboardHomePath(role),
      key: "dashboard",
      icon: LayoutDashboard,
    });
  }

  items.push(...rest);
  return items;
}

type AuthSession = typeof authClient.$Infer.Session;

function isRouteActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);
}

function MobileNav({
  pathname,
  session,
  sessionPending,
  navItems,
}: {
  pathname: string;
  session: AuthSession | null;
  sessionPending: boolean;
  navItems: NavItem[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const t = useTranslations("Navbar");

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <>
      <div className="flex items-center gap-2 xl:hidden">
        <div className="flex items-center">
          {sessionPending ? (
            <div
              aria-label={t("loadingAccount")}
              className="size-11 shrink-0 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.08]"
            />
          ) : session?.user ? (
            <UserAccountMenu session={session} compact />
          ) : null}
        </div>
        <button
          type="button"
          aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          className="cursor-pointer flex size-11 items-center justify-center rounded-2xl border border-[color:var(--kh-line)] bg-white/70 text-[#103c2c] transition-colors hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/10"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X aria-hidden="true" className="size-5" />
          ) : (
            <Menu aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={reduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-full z-50 overflow-hidden border-y border-[color:var(--kh-line)] bg-[color:var(--kh-card)] shadow-[0_30px_60px_-30px_rgba(6,60,40,0.4)] xl:hidden"
          >
            <div className="kh-shell flex max-h-[calc(100dvh-8rem)] flex-col gap-1.5 overflow-y-auto py-4">
              {navItems.map(({ href, key, icon: Icon }, index) => {
                const active = isRouteActive(pathname, href);

                return (
                  <Fragment key={href}>
                    <motion.div
                      initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * index }}
                    >
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`flex min-h-12 items-center justify-between rounded-2xl px-4 text-sm font-bold transition-colors ${
                        active
                          ? "bg-emerald-50 text-[#103c2c] dark:bg-lime-300/12 dark:text-lime-200"
                          : "text-stone-700 hover:bg-stone-50 hover:text-[#103c2c] dark:text-stone-300 dark:hover:bg-white/5"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`flex size-8 items-center justify-center rounded-xl ${
                            active
                              ? "bg-[#103c2c] text-lime-200 dark:bg-lime-300 dark:text-[#0c2b20]"
                              : "bg-stone-100 text-emerald-700 dark:bg-white/5 dark:text-lime-300"
                          }`}
                        >
                          <Icon aria-hidden="true" className="size-4" />
                        </span>
                        {t(key)}
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className={`size-4 transition-transform ${
                          active ? "text-emerald-700 dark:text-lime-300" : "opacity-40"
                        }`}
                      />
                    </Link>
                    </motion.div>
                    {index === 0 && sessionPending && (
                      <motion.div
                        role="status"
                        aria-label={t("loadingDashboard")}
                        initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.04 }}
                        className="flex min-h-12 items-center gap-2.5 rounded-2xl px-4"
                      >
                        <span className="size-8 shrink-0 animate-pulse rounded-xl bg-stone-200/70 dark:bg-white/[0.08]" />
                        <span className="h-4 w-28 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.08]" />
                      </motion.div>
                    )}
                  </Fragment>
                );
              })}
              {sessionPending ? (
                <div className="mt-3 flex gap-2 border-t border-[color:var(--kh-line)] pt-4">
                  <div className="h-10 flex-1 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.06]" />
                  <div className="h-10 flex-1 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.06]" />
                </div>
              ) : !session?.user ? (
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[color:var(--kh-line)] pt-4">
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="kh-btn-secondary min-h-11 px-4 text-sm"
                  >
                    {t("login")}
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="kh-btn-primary min-h-11 px-4 text-sm"
                  >
                    {t("register")}
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              ) : null}
              <div className="mt-3 flex items-center justify-center gap-2 border-t border-[color:var(--kh-line)] pt-4">
                <LanguageToggle />
                <ThemeToggle />
              </div>
              <p className="pt-2 text-center text-[11px] font-medium text-stone-500 dark:text-stone-400">
                {t("tagline")}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const t = useTranslations("Navbar");
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const navItems = getNavItems(
    sessionPending ? null : (session?.user?.role ?? null),
  );

  const announcements = [
    t("announcement1"),
    t("announcement2"),
    t("announcement3"),
  ];

  if (pathname.startsWith("/dashboard")) {
    return null;
  }

  return (
    <>
      <div className="relative overflow-hidden bg-[#0a251b] text-emerald-50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(201,242,122,0.16),transparent_65%)]"
        />
        <div className="kh-shell relative flex min-h-8 items-center gap-3 py-1 text-[10.5px] font-semibold tracking-[0.04em] sm:text-[11.5px]">
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-lime-200/20 bg-lime-200/10 px-2.5 py-1 text-[9.5px] font-black uppercase tracking-[0.14em] text-lime-200 sm:inline-flex">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime-300 opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-lime-300" />
            </span>
            Live
          </span>
          <Leaf aria-hidden="true" className="size-3.5 shrink-0 text-lime-300" />
          <div
            className="announcement-marquee min-w-0 flex-1"
            aria-label={announcements.join(" ")}
          >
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
                          ✦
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

      <header className="sticky top-0 z-50 border-b border-[color:var(--kh-line)] bg-white/92 shadow-[0_12px_40px_-30px_rgba(6,60,40,0.5)] dark:bg-[#0b1410]/92">
        <nav
          aria-label="Main navigation"
          className="kh-shell relative flex min-h-[4.5rem] items-center justify-between gap-2 xl:gap-4"
        >
        <Link
          href="/"
          aria-label="KrishiHaat home"
          className="group flex shrink-0 items-center gap-2.5 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700 dark:focus-visible:outline-lime-300"
        >
          <span className="relative flex size-11 items-center justify-center overflow-hidden rounded-[1.1rem] bg-[#103c2c] text-lime-200 shadow-[0_12px_24px_-12px_rgba(12,43,32,0.8)] transition-transform duration-300 group-hover:-rotate-6 dark:bg-lime-300 dark:text-[#0c2b20]">
            <Leaf
              aria-hidden="true"
              className="size-6 transition-transform duration-300 group-hover:scale-110"
              strokeWidth={2.2}
            />
            <span
              aria-hidden="true"
              className="absolute -right-2 -top-2 size-5 rounded-full bg-lime-300/25 dark:bg-emerald-900/20"
            />
          </span>
          <span className="leading-tight">
            <span className="block text-[20px] font-black tracking-[-0.03em] text-[#103c2c] dark:text-white">
              Krishi<span className="text-emerald-600 dark:text-lime-300">Haat</span>
            </span>
            <span className="hidden text-[9.5px] font-bold uppercase tracking-[0.17em] text-stone-500 sm:block dark:text-stone-400">
              {t("brandTagline")}
            </span>
          </span>
        </Link>

        <div className="hidden items-center justify-between gap-0.5 rounded-full border border-[color:var(--kh-line)] bg-stone-100/70 p-0.5 md:flex lg:p-1 xl:flex-1 dark:bg-white/[0.045]">
          {navItems.map(({ href, key, icon: Icon }, index) => {
            const active = isRouteActive(pathname, href);
            const label = t(key);

            return (
              <Fragment key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`relative inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 py-2 text-[11px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 lg:gap-1.5 lg:px-3 lg:py-2.5 lg:text-[12.5px] xl:text-[13px] ${
                    active
                      ? "text-[#103c2c] dark:text-[#0c2b20]"
                      : "text-stone-600 hover:text-[#103c2c] dark:text-stone-300 dark:hover:text-lime-200"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="active-nav-pill"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 380, damping: 32 }
                      }
                      className="absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-emerald-950/8 dark:bg-lime-300 dark:ring-0"
                    />
                  )}
                  <Icon
                    aria-hidden="true"
                    className={`relative hidden size-3.5 shrink-0 lg:block ${
                      href === "/ai"
                        ? "text-amber-600 dark:text-amber-300"
                        : active
                          ? "text-emerald-700 dark:text-[#0c2b20]"
                          : "text-emerald-700/70 dark:text-lime-300/80"
                    }`}
                  />
                  <span className="relative">{label}</span>
                </Link>
                {index === 0 && sessionPending && (
                  <span
                    role="status"
                    aria-label={t("loadingDashboard")}
                    className="mx-0.5 inline-flex h-8 w-20 shrink-0 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.08] lg:h-9 lg:w-24"
                  />
                )}
              </Fragment>
            );
          })}
        </div>

        <div className="hidden min-w-0 items-center justify-end gap-2 xl:flex">
          <LanguageToggle />
          <ThemeToggle />
          {sessionPending ? (
            <div
              aria-label={t("loadingAccount")}
              className="h-11 w-36 shrink-0 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.08]"
            />
          ) : session?.user ? (
            <UserAccountMenu session={session} />
          ) : (
            <>
              <Link
                href="/login"
                className="shrink-0 whitespace-nowrap rounded-full px-4 py-2.5 text-[13px] font-bold text-stone-700 transition-colors hover:bg-stone-100 hover:text-[#103c2c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-stone-300 dark:hover:bg-white/10 dark:hover:text-lime-200"
              >
                {t("login")}
              </Link>
              <Link
                href="/register"
                className="group relative inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 overflow-hidden whitespace-nowrap rounded-full bg-[#103c2c] px-5 text-[13px] font-black text-white shadow-[0_14px_30px_-16px_rgba(12,43,32,0.9)] transition-all hover:-translate-y-0.5 hover:bg-[#18573f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-lime-300 dark:text-[#0c2b20] dark:hover:bg-lime-200"
              >
                <span className="relative">{t("register")}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="relative size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </>
          )}
        </div>

          <MobileNav
            key={pathname}
            pathname={pathname}
            session={session}
            sessionPending={sessionPending}
            navItems={navItems}
          />
        </nav>
      </header>
    </>
  );
}
