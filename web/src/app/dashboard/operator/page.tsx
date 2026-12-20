"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  Banknote,
  Package,
  PlusCircle,
  RotateCcw,
  Sprout,
  Weight,
} from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";
import { authClient } from "@/lib/auth-client";
import type { OperatorProfile, OperatorStats } from "@/types/dashboard";

export default function OperatorDashboardOverviewPage() {
  const { data: session } = authClient.useSession();
  const t = useTranslations("OperatorOverview");
  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [profile, setProfile] = useState<OperatorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadOverview = async () => {
      try {
        const token = await fetchApiToken();
        const [statsRes, profileRes] = await Promise.all([
          apiFetch<{ success: boolean; data: OperatorStats }>("/api/operator/stats", {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          apiFetch<{ success: boolean; data: OperatorProfile }>("/api/users/me", {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
        ]);

        if (cancelled) return;
        setStats(statsRes.data);
        setProfile(profileRes.data);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : t("overviewError"),
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadOverview();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, t]);

  const isVerified = profile?.isVerified ?? session?.user.isVerified ?? false;
  const farmName = profile?.farmName || session?.user.farmName || t("farmFallback");

  const cards = [
    { key: "statTotalBatches", value: String(stats?.totalBatches ?? 0), icon: Package },
    { key: "statOpenBatches", value: String(stats?.openBatches ?? 0), icon: Sprout },
    { key: "statTotalKgSold", value: `${stats?.totalKgSold ?? 0} kg`, icon: Weight },
    { key: "statTotalRevenue", value: `৳${(stats?.totalRevenue ?? 0).toLocaleString()}`, icon: Banknote },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            {t("subtitle", { farmName })}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link href="/dashboard/operator/my-batches" className="kh-btn-secondary text-xs">
            {t("myBatches")}
          </Link>
          {isVerified && (
            <Link href="/dashboard/operator/add-batch" className="kh-btn-primary text-xs">
              <PlusCircle aria-hidden="true" className="size-4" />
              {t("addBatch")}
            </Link>
          )}
        </div>
      </div>

      {!loading && !isVerified && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-2xl border border-amber-300/70 bg-amber-50 p-4 text-xs leading-5 text-amber-950 dark:border-amber-300/25 dark:bg-amber-300/10 dark:text-amber-100"
        >
          <AlertTriangle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-300" />
          <p className="font-semibold">{t("verificationTitle")}</p>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="kh-card h-28 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="kh-card rounded-2xl p-6 text-center">
          <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">{error}</p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              setReloadKey((k) => k + 1);
            }}
            className="cursor-pointer kh-btn-secondary mt-4 text-xs"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            {t("tryAgain")}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.key} className="kh-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-stone-500 dark:text-stone-400">
                    {t(item.key)}
                  </p>
                  <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
                    <Icon aria-hidden="true" className="size-4" />
                  </span>
                </div>
                <p className="kh-display mt-3 text-2xl font-bold text-[#12362b] dark:text-stone-50">
                  {item.value}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
