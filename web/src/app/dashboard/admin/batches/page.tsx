"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, RotateCcw } from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface AdminBatch {
  _id: string;
  title: string;
  cropName: string;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  status: string;
}

const STATUS_FILTERS = [
  { value: "", label: "All" },
  { value: "open", label: "Open" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const;

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export default function AdminBatchesPage() {
  const [batches, setBatches] = useState<AdminBatch[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadBatches = async () => {
      try {
        const token = await fetchApiToken();
        const query = statusFilter
          ? `?status=${encodeURIComponent(statusFilter)}`
          : "";
        const response = await apiFetch<{
          success: boolean;
          data: AdminBatch[];
        }>(`/api/admin/batches${query}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        setBatches(response.data ?? []);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : "Could not load batches.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadBatches();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, reloadKey]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
          All Harvest Batches
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Read-only overview of every harvest batch across all farmer groups.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter.value;
          return (
            <button
              key={filter.label}
              type="button"
              onClick={() => {
                setLoading(true);
                setStatusFilter(filter.value);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-[#103c2c] text-white dark:bg-lime-300 dark:text-[#0c2b20]"
                  : "border border-[color:var(--kh-line)] bg-[color:var(--kh-card)] text-stone-600 hover:border-emerald-700/30 dark:text-stone-300"
              }`}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="kh-card h-18 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]"
            />
          ))}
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
      ) : batches.length === 0 ? (
        <div className="kh-card rounded-2xl p-8 text-center">
          <Package aria-hidden="true" className="mx-auto size-10 text-stone-400" />
          <h2 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
            No batches match this status
          </h2>
        </div>
      ) : (
        <div className="kh-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[color:var(--kh-line)] bg-stone-50/80 text-[11px] font-black uppercase tracking-[0.08em] text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
                <tr>
                  <th className="px-4 py-3.5">Operator</th>
                  <th className="px-4 py-3.5">Crop & Batch</th>
                  <th className="px-4 py-3.5">Harvest Date</th>
                  <th className="px-4 py-3.5">Sold / Total Kg</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--kh-line)]">
                {batches.map((batch) => {
                  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);

                  return (
                    <tr
                      key={batch._id}
                      className="hover:bg-stone-50/50 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#12362b] dark:text-stone-100">
                          {batch.farmName}
                        </p>
                        <p className="text-[11px] text-stone-500 dark:text-stone-400">
                          {batch.operatorName} · {batch.operatorEmail}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/batches/${batch._id}`}
                          className="font-bold text-emerald-800 hover:underline dark:text-lime-300"
                        >
                          {batch.cropName}
                        </Link>
                        <p className="max-w-56 truncate text-[11px] text-stone-500 dark:text-stone-400">
                          {batch.title}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                        {formatDate(batch.harvestDate)}
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {soldKg} / {batch.totalKg} kg
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={batch.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
