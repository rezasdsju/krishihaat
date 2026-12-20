"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  CreditCard,
  Home,
  LayoutDashboard,
  Leaf,
  LoaderCircle,
  LogOut,
  Menu,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  PlusCircle,
  ShoppingBag,
  Sprout,
  UserRound,
  Users,
  X,
} from "lucide-react";
import AuthToast, {
  type AuthToastState,
} from "@/components/auth/AuthToast";
import ThemeToggle from "@/components/preferences/ThemeToggle";
import { authClient } from "@/lib/auth-client";
import { queueFlashToast } from "@/lib/flash-toast";
import { getDashboardHomePath, type AppRole } from "@/lib/roles";

interface NavItem {
  href: string;
  labelKey: string;
  icon: typeof LayoutDashboard;
}

const ROLE_NAV: Record<AppRole, NavItem[]> = {
  user: [
    { href: "/dashboard/user", labelKey: "navOverview", icon: LayoutDashboard },
    { href: "/dashboard/user/orders", labelKey: "navMyOrders", icon: ShoppingBag },
    { href: "/dashboard/user/payments", labelKey: "navPayments", icon: CreditCard },
    { href: "/dashboard/profile", labelKey: "navProfile", icon: UserRound },
  ],
  operator: [
    { href: "/dashboard/operator", labelKey: "navOverview", icon: LayoutDashboard },
    { href: "/dashboard/operator/add-batch", labelKey: "navAddBatch", icon: PlusCircle },
    { href: "/dashboard/operator/my-batches", labelKey: "navMyBatches", icon: Package },
    { href: "/dashboard/profile", labelKey: "navProfile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", labelKey: "navOverview", icon: LayoutDashboard },
    { href: "/dashboard/admin/crops", labelKey: "navCrops", icon: Sprout },
    { href: "/dashboard/admin/users", labelKey: "navUsers", icon: Users },
    { href: "/dashboard/admin/batches", labelKey: "navBatches", icon: Package },
    { href: "/dashboard/admin/transactions", labelKey: "navTransactions", icon: CreditCard },
    { href: "/dashboard/profile", labelKey: "navProfile", icon: UserRound },
  ],
};

function getRequiredRoleForPath(pathname: string): AppRole | null {
  if (pathname.startsWith("/dashboard/user")) return "user";
  if (pathname.startsWith("/dashboard/operator")) return "operator";
  if (pathname.startsWith("/dashboard/admin")) return "admin";
  return null;
}

function normalizeRole(role?: string | null): AppRole {
  if (role === "operator" || role === "admin") return role;
  return "user";
}

export default function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const t = useTranslations("DashboardShell");

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [toast, setToast] = useState<AuthToastState | null>(null);
  const toastId = useRef(1);
  const signingOutRef = useRef(false);

  const user = session?.user;
  const role = normalizeRole(user?.role);
  const requiredRole = getRequiredRoleForPath(pathname);
  const wrongRole = Boolean(user && requiredRole && requiredRole !== role);

  useEffect(() => {
    if (isPending || signingOutRef.current) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (wrongRole) {
      router.replace(getDashboardHomePath(role));
    }
  }, [isPending, user, wrongRole, role, pathname, router]);

  const dismissToast = useCallback((id: number) => {
    setToast((current) => (current?.id === id ? null : current));
  }, []);

  if (isPending || !user || wrongRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f4ec] px-6 dark:bg-[#0b1410]">
        <div className="flex items-center gap-3 rounded-2xl border border-[color:var(--kh-line)] bg-[color:var(--kh-card)] px-6 py-4 text-sm font-bold text-[#12362b] dark:text-stone-100">
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin text-emerald-700 dark:text-lime-300" />
          {t("loadingDashboard")}
        </div>
      </div>
    );
  }

  const navItems = ROLE_NAV[role];
  const displayName = user.name?.trim() || user.email;
  const initials = displayName.charAt(0).toUpperCase();
  const roleLabel =
    role === "admin"
      ? t("roleAdmin")
      : role === "operator"
        ? t("roleOperator")
        : t("roleBuyer");

  const handleSignOut = async () => {
    if (signingOut) return;

    setSigningOut(true);
    signingOutRef.current = true;

    try {
      await authClient.signOut();

      queueFlashToast({
        tone: "success",
        title: t("logoutSuccess"),
        description: t("logoutSuccessDetail"),
      });

      router.replace("/");
      router.refresh();
    } catch {
      signingOutRef.current = false;
      setSigningOut(false);
      setToast({
        id: toastId.current++,
        tone: "error",
        title: t("logoutError"),
        description: t("logoutErrorDetail"),
      });
    }
  };

  const renderNavLinks = (isCollapsed: boolean) => (
    <nav aria-label={t("navAriaLabel")} className="flex-1 space-y-1.5 px-3 py-4">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isRootDashboard =
          item.href === `/dashboard/${role}` && pathname === item.href;
        const active =
          item.href === `/dashboard/${role}`
            ? isRootDashboard
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileOpen(false)}
            title={isCollapsed ? t(item.labelKey) : undefined}
            className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${
              active
                ? "bg-[#103c2c] text-white shadow-sm dark:bg-lime-300 dark:text-[#0c2b20]"
                : "text-stone-600 hover:bg-emerald-50/80 hover:text-[#12362b] dark:text-stone-300 dark:hover:bg-white/[0.06] dark:hover:text-white"
            } ${isCollapsed ? "justify-center px-2" : ""}`}
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            {!isCollapsed && <span>{t(item.labelKey)}</span>}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="flex min-h-screen bg-[#f6f4ec] text-[color:var(--kh-ink)] dark:bg-[#0b1410]">
        <aside
          className={`hidden shrink-0 flex-col border-r border-[color:var(--kh-line)] bg-[color:var(--kh-card)] transition-all duration-200 lg:flex ${
            collapsed ? "w-20" : "w-64"
          }`}
        >
          <div className="flex h-16 items-center justify-between border-b border-[color:var(--kh-line)] px-4">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#103c2c] text-lime-300 dark:bg-lime-300 dark:text-[#0c2b20]">
                <Leaf aria-hidden="true" className="size-4.5" />
              </span>
              {!collapsed && (
                <span className="kh-display text-lg font-bold text-[#12362b] dark:text-stone-50">
                  KrishiHaat
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={collapsed ? t("expandSidebar") : t("collapseSidebar")}
              className="cursor-pointer flex size-8 items-center justify-center rounded-xl text-stone-500 transition hover:bg-stone-100 hover:text-[#12362b] dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              {collapsed ? (
                <PanelLeftOpen aria-hidden="true" className="size-4" />
              ) : (
                <PanelLeftClose aria-hidden="true" className="size-4" />
              )}
            </button>
          </div>

          {renderNavLinks(collapsed)}

          <div className="border-t border-[color:var(--kh-line)] p-3">
            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className={`cursor-pointer disabled:cursor-not-allowed flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60 dark:text-rose-300 dark:hover:bg-rose-400/10 ${
                collapsed ? "justify-center px-2" : ""
              }`}
            >
              <LogOut aria-hidden="true" className="size-4 shrink-0" />
              {!collapsed && <span>{signingOut ? t("signingOut") : t("logout")}</span>}
            </button>
          </div>
        </aside>

        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 cursor-pointer bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 flex w-68 max-w-[80vw] flex-col border-r border-[color:var(--kh-line)] bg-[color:var(--kh-card)]">
              <div className="flex h-16 items-center justify-between border-b border-[color:var(--kh-line)] px-4">
                <Link href="/" className="flex items-center gap-2.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#103c2c] text-lime-300 dark:bg-lime-300 dark:text-[#0c2b20]">
                    <Leaf aria-hidden="true" className="size-4.5" />
                  </span>
                  <span className="kh-display text-lg font-bold text-[#12362b] dark:text-stone-50">
                    KrishiHaat
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label={t("closeSidebar")}
                  className="cursor-pointer flex size-8 items-center justify-center rounded-xl text-stone-500 hover:bg-stone-100 dark:hover:bg-white/10"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </div>
              {renderNavLinks(false)}
              <div className="mt-auto border-t border-[color:var(--kh-line)] p-3">
                <button
                  type="button"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  className="cursor-pointer disabled:cursor-not-allowed flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-60 dark:text-rose-300 dark:hover:bg-rose-400/10"
                >
                  <LogOut aria-hidden="true" className="size-4 shrink-0" />
                  <span>{signingOut ? t("signingOut") : t("logout")}</span>
                </button>
              </div>
            </aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[color:var(--kh-line)] bg-[color:var(--kh-card)]/95 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label={t("openSidebar")}
                className="cursor-pointer flex size-9 items-center justify-center rounded-xl border border-[color:var(--kh-line)] text-stone-600 lg:hidden dark:text-stone-300"
              >
                <Menu aria-hidden="true" className="size-4" />
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--kh-line)] px-3 py-1.5 text-xs font-bold text-stone-600 transition hover:border-emerald-700/30 hover:text-emerald-800 dark:text-stone-300 dark:hover:text-lime-200"
              >
                <Home aria-hidden="true" className="size-3.5" />
                <span className="hidden sm:inline">{t("backToHome")}</span>
              </Link>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
              <ThemeToggle />
              <div className="flex items-center gap-2.5 rounded-full border border-[color:var(--kh-line)] bg-stone-50/70 py-1 pl-1.5 pr-3 dark:bg-white/[0.04]">
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.image}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    className="size-8 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex size-8 items-center justify-center rounded-full bg-[#103c2c] text-xs font-black text-lime-200 dark:bg-lime-300 dark:text-[#0c2b20]">
                    {initials}
                  </span>
                )}
                <div className="hidden text-left sm:block">
                  <p className="max-w-36 truncate text-xs font-bold leading-4 text-[#12362b] dark:text-stone-100">
                    {displayName}
                  </p>
                  <p className="text-[10px] font-black uppercase tracking-[0.08em] text-emerald-700 dark:text-lime-300">
                    {roleLabel}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
      <AuthToast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
