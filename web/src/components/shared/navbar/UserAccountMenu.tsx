"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sprout,
  UserRound,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { getDashboardHomePath } from "@/lib/roles";

type AuthSession = typeof authClient.$Infer.Session;

export default function UserAccountMenu({
  session,
  compact = false,
}: {
  session: AuthSession;
  compact?: boolean;
}) {
  const router = useRouter();
  const t = useTranslations("Navbar");
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState(false);
  const user = session.user;
  const name = user.name.trim() || user.email;
  const initial = name.charAt(0).toUpperCase();
  const roleKey =
    user.role === "operator"
      ? "roleOperator"
      : user.role === "admin"
        ? "roleAdmin"
        : "roleBuyer";
  const dashboardHref = getDashboardHomePath(user.role);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !containerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleSignOut = async () => {
    setSigningOut(true);
    setSignOutError(false);

    try {
      const { error } = await authClient.signOut();
      if (error) {
        setSignOutError(true);
        return;
      }

      setOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={compact ? "relative shrink-0" : "relative min-w-0"}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label={t("accountPreview", { name })}
        aria-expanded={open}
        aria-controls="user-account-panel"
        aria-haspopup="dialog"
        title={`${name} — ${t("accountTooltip")}`}
        onClick={() => {
          setSignOutError(false);
          setOpen((current) => !current);
        }}
        className={`cursor-pointer group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-[color:var(--kh-line)] bg-white/75 py-1.5 pl-1.5 pr-3 text-left text-[#103c2c] shadow-sm transition hover:border-emerald-700/25 hover:bg-emerald-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-white/[0.05] dark:text-white dark:hover:border-lime-300/25 dark:hover:bg-white/[0.09] ${
          compact
            ? "size-11 shrink-0 justify-center p-0"
            : "min-w-0 max-w-full"
        }`}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#103c2c] text-xs font-black text-lime-200 dark:bg-lime-300 dark:text-[#0c2b20]">
          {initial || <UserRound aria-hidden="true" className="size-4" />}
        </span>
        {!compact && (
          <>
            <span className="min-w-0 max-w-32 truncate text-[13px] font-bold">
              {name}
            </span>
            <ChevronDown
              aria-hidden="true"
              className={`size-3.5 shrink-0 text-stone-500 transition-transform dark:text-stone-400 ${
                open ? "rotate-180" : ""
              }`}
            />
          </>
        )}
      </button>

      {open && (
        <section
          id="user-account-panel"
          role="dialog"
          aria-label={t("accountCardTitle")}
          className={`absolute top-[calc(100%+0.65rem)] z-[70] w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-[color:var(--kh-line)] bg-[color:var(--kh-card)] text-[color:var(--kh-ink)] shadow-[0_24px_70px_-24px_rgba(6,60,40,0.42)] ${
            compact ? "right-[-3.25rem]" : "right-0"
          }`}
        >
          <div className="bg-[#103c2c] p-5 text-white dark:bg-[#10291e]">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-lime-300 text-sm font-black text-[#0c2b20]">
                {initial || <UserRound aria-hidden="true" className="size-5" />}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-sm font-black">{name}</h2>
                <p className="mt-1 truncate text-xs text-emerald-50/75">
                  {user.email}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-lime-200/20 bg-lime-200/10 px-2 py-1 text-[10px] font-bold text-lime-200">
                <ShieldCheck aria-hidden="true" className="size-3" />
                {t(roleKey)}
              </span>
            </div>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.12em] text-lime-200/80">
              {t("signedIn")}
            </p>
          </div>

          <div className="space-y-3 p-4">
            <h3 className="text-[11px] font-black uppercase tracking-[0.12em] text-stone-500 dark:text-stone-400">
              {t("accountCardTitle")}
            </h3>
            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5">
                <Mail aria-hidden="true" className="size-3.5 shrink-0 text-emerald-700 dark:text-lime-300" />
                <dt className="sr-only">{t("accountEmail")}</dt>
                <dd className="truncate">{user.email}</dd>
              </div>
              {user.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone aria-hidden="true" className="size-3.5 shrink-0 text-emerald-700 dark:text-lime-300" />
                  <dt className="sr-only">{t("accountPhone")}</dt>
                  <dd>{user.phone}</dd>
                </div>
              )}
              {user.district && (
                <div className="flex items-center gap-2.5">
                  <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-emerald-700 dark:text-lime-300" />
                  <dt className="sr-only">{t("accountDistrict")}</dt>
                  <dd>{user.district}</dd>
                </div>
              )}
              {user.farmName && (
                <div className="flex items-center gap-2.5">
                  <Sprout aria-hidden="true" className="size-3.5 shrink-0 text-emerald-700 dark:text-lime-300" />
                  <dt className="sr-only">{t("accountFarm")}</dt>
                  <dd className="truncate">{user.farmName}</dd>
                </div>
              )}
            </dl>

            {user.role === "operator" && (
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-[color:var(--kh-line)] bg-stone-50/70 px-3 py-2.5 dark:bg-white/[0.035]">
                <span className="text-[11px] font-bold text-stone-600 dark:text-stone-300">
                  {t("verificationLabel")}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 dark:text-lime-200">
                  <BadgeCheck aria-hidden="true" className="size-3.5" />
                  {user.isVerified ? t("verifiedOperator") : t("pendingVerification")}
                </span>
              </div>
            )}

            <p className="text-[10px] leading-4 text-stone-500 dark:text-stone-400">
              {t("accountPrivacy")}
            </p>

            {signOutError && (
              <p role="alert" className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                {t("signOutError")}
              </p>
            )}

            <Link
              href={dashboardHref}
              onClick={() => setOpen(false)}
              className="flex min-h-10 w-full items-center justify-center gap-2 rounded-2xl border border-[color:var(--kh-line)] bg-stone-50/80 px-4 text-xs font-black text-[#12362b] transition hover:border-emerald-700/30 hover:bg-emerald-50/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:bg-white/[0.04] dark:text-stone-100 dark:hover:border-lime-300/30 dark:hover:bg-white/[0.08]"
            >
              <LayoutDashboard aria-hidden="true" className="size-3.5" />
              {t("dashboard")}
            </Link>

            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="cursor-pointer flex min-h-10 w-full items-center justify-center gap-2 rounded-2xl bg-[#103c2c] px-4 text-xs font-black text-white transition hover:bg-[#18573f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-wait disabled:opacity-65 dark:bg-lime-300 dark:text-[#0c2b20] dark:hover:bg-lime-200 dark:focus-visible:outline-lime-300"
            >
              <LogOut aria-hidden="true" className="size-3.5" />
              {signingOut ? t("signingOut") : t("logout")}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
