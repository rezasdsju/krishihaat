"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Banknote,
  BarChart3,
  Package,
  RotateCcw,
  Sprout,
  Users,
} from "lucide-react";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface CategoryRevenue {
  category: string;
  revenue: number;
}

interface AdminStats {
  totalUsers: number;
  totalOperators: number;
  pendingOperators: number;
  totalBatches: number;
  totalRevenue: number;
  revenueByCategory: CategoryRevenue[];
}

export default function AdminDashboardOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      try {
        const token = await fetchApiToken();
        const response = await apiFetch<{ success: boolean; data: AdminStats }>(
          "/api/admin/stats",
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          },
        );
        if (cancelled) return;
        setStats(response.data);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : "Could not load platform analytics.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadStats();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const maxRevenue = Math.max(
    1,
    ...(stats?.revenueByCategory ?? []).map((item) => item.revenue),
  );

  const cards = [
    {
      label: "Total Users",
      value: String(stats?.totalUsers ?? 0),
      hint: "Registered accounts",
      icon: Users,
    },
    {
      label: "Total Operators",
      value: String(stats?.totalOperators ?? 0),
      hint: `${stats?.pendingOperators ?? 0} waiting for verification`,
      icon: Sprout,
    },
    {
      label: "Total Batches",
      value: String(stats?.totalBatches ?? 0),
      hint: "All harvest listings",
      icon: Package,
    },
    {
      label: "Total Revenue",
      value: `৳${(stats?.totalRevenue ?? 0).toLocaleString()}`,
      hint: "Validated online payments",
      icon: Banknote,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
            Platform Analytics
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Monitor accounts, operator verifications, harvest volume, and category revenue.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href="/dashboard/admin/users" className="kh-btn-secondary text-xs">
            Verify Operators
          </Link>
          <Link href="/dashboard/admin/crops" className="kh-btn-primary text-xs">
            Manage Crops
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="kh-card h-28 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]"
              />
            ))}
          </div>
          <div className="kh-card h-64 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]" />
        </div>
      ) : error ? (
        <div className="kh-card rounded-2xl p-6 text-center">
          <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
            {error}
          </p>
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setError(null);
              setReloadKey((k) => k + 1);
            }}
            className="kh-btn-secondary mt-4 text-xs"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="kh-card rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-stone-500 dark:text-stone-400">
                      {item.label}
                    </p>
                    <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                  </div>
                  <p className="kh-display mt-3 text-2xl font-bold text-[#12362b] dark:text-stone-50">
                    {item.value}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-stone-500 dark:text-stone-400">
                    {item.hint}
                  </p>
                </div>
              );
            })}
          </div>

          <section className="kh-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-[#12362b] dark:text-stone-100">
                  Revenue by Crop Category
                </h2>
                <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                  Aggregated from validated transactions across all batches
                </p>
              </div>
              <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
                <BarChart3 aria-hidden="true" className="size-4" />
              </span>
            </div>

            {!stats?.revenueByCategory?.length ? (
              <p className="mt-6 text-sm text-stone-500 dark:text-stone-400">
                No validated revenue records yet.
              </p>
            ) : (
              <div className="mt-6 space-y-4" role="list" aria-label="Revenue by category chart">
                {stats.revenueByCategory.map((item) => {
                  const widthPercent = Math.max(
                    6,
                    Math.round((item.revenue / maxRevenue) * 100),
                  );
                  return (
                    <div key={item.category} role="listitem" className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#12362b] dark:text-stone-100">
                          {item.category}
                        </span>
                        <span className="font-bold text-emerald-800 dark:text-lime-300">
                          ৳{item.revenue.toLocaleString()}
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-stone-100 dark:bg-white/[0.06]">
                        <div
                          className="h-full rounded-full bg-linear-to-r from-[#103c2c] to-emerald-600 transition-all duration-500 dark:from-lime-400 dark:to-emerald-400"
                          style={{ width: `${widthPercent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
