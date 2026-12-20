"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { RotateCcw, ShoppingBag } from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";
import type { AdminPayment } from "@/types/dashboard";

interface AdminPaymentsResponse {
  success: boolean;
  payments: AdminPayment[];
  totalValidRevenue: number;
}

const STATUS_FILTERS = [
  { value: "", key: "filterAll" },
  { value: "VALID", key: "filterValid" },
  { value: "FAILED", key: "filterFailed" },
  { value: "CANCELLED", key: "filterCancelled" },
] as const;

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);
};

export default function AdminTransactionsPage() {
  const t = useTranslations("AdminTransactions");
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [totalValidRevenue, setTotalValidRevenue] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadPayments = async () => {
      try {
        const token = await fetchApiToken();
        const query = statusFilter
          ? `?status=${encodeURIComponent(statusFilter)}`
          : "";
        const response = await apiFetch<AdminPaymentsResponse>(
          `/api/admin/payments${query}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          },
        );
        if (cancelled) return;
        setPayments(response.payments ?? []);
        setTotalValidRevenue(response.totalValidRevenue ?? 0);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : t("errorTitle"),
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadPayments();
    return () => {
      cancelled = true;
    };
  }, [statusFilter, reloadKey, t]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
          {t("title")}
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          {t("subtitle")}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="kh-card rounded-2xl p-5">
          <p className="text-xs font-bold text-stone-500 dark:text-stone-400">
            {t("totalValidRevenue")}
          </p>
          <p className="kh-display mt-3 text-2xl font-bold text-emerald-800 dark:text-lime-300">
            ৳{totalValidRevenue.toLocaleString()}
          </p>
        </div>
        <div className="kh-card rounded-2xl p-5">
          <p className="text-xs font-bold text-stone-500 dark:text-stone-400">
            {t("paymentRecords")}
          </p>
          <p className="kh-display mt-3 text-2xl font-bold text-[#12362b] dark:text-stone-50">
            {payments.length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter.value;
          return (
            <button
              key={filter.key}
              type="button"
              onClick={() => {
                setLoading(true);
                setStatusFilter(filter.value);
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                active
                  ? "bg-[#103c2c] text-white dark:bg-lime-300 dark:text-[#0c2b20]"
                  : "border border-[color:var(--kh-line)] bg-[color:var(--kh-card)] text-stone-600 hover:border-emerald-700/30 dark:text-stone-300"
              }`}
            >
              {t(filter.key)}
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
              setReloadKey((key) => key + 1);
            }}
            className="cursor-pointer kh-btn-secondary mt-4 text-xs"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            {t("tryAgain")}
          </button>
        </div>
      ) : payments.length === 0 ? (
        <div className="kh-card rounded-2xl p-8 text-center">
          <ShoppingBag aria-hidden="true" className="mx-auto size-10 text-stone-400" />
          <h2 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
            {t("emptyTitle")}
          </h2>
        </div>
      ) : (
        <div className="kh-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[color:var(--kh-line)] bg-stone-50/80 text-[11px] font-black uppercase tracking-[0.08em] text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
                <tr>
                  <th className="px-4 py-3.5">{t("colTransactionId")}</th>
                  <th className="px-4 py-3.5">{t("colBuyer")}</th>
                  <th className="px-4 py-3.5">{t("colOperator")}</th>
                  <th className="px-4 py-3.5">{t("colCrop")}</th>
                  <th className="px-4 py-3.5">{t("colAmount")}</th>
                  <th className="px-4 py-3.5">{t("colMethod")}</th>
                  <th className="px-4 py-3.5">{t("colStatus")}</th>
                  <th className="px-4 py-3.5">{t("colDate")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--kh-line)]">
                {payments.map((payment) => (
                  <tr
                    key={payment._id}
                    className="hover:bg-stone-50/50 dark:hover:bg-white/[0.02]"
                  >
                    <td className="px-4 py-3 font-mono font-bold text-[#12362b] dark:text-stone-100">
                      {payment.tranId}
                    </td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                      {payment.buyerEmail}
                    </td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                      {payment.operatorEmail}
                    </td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                      {payment.cropName}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-800 dark:text-lime-300">
                      ৳{payment.amount} {payment.currency}
                    </td>
                    <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                      {payment.cardType || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                      {formatDate(payment.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
