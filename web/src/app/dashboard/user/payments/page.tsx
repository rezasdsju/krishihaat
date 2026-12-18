"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CreditCard, RotateCcw } from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface BuyerPayment {
  _id: string;
  batchId: string;
  tranId: string;
  amount: number;
  currency: string;
  status: string;
  cardType: string;
  cropName: string;
  createdAt: string;
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export default function UserPaymentsPage() {
  const [payments, setPayments] = useState<BuyerPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadPayments = async () => {
      try {
        const token = await fetchApiToken();
        const data = await apiFetch<{
          success: boolean;
          payments: BuyerPayment[];
        }>("/api/payments/my", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        setPayments(data.payments ?? []);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : "Could not load your payment history.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadPayments();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
          Payment History
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Review all your online transactions, payment methods, and statuses.
        </p>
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
      ) : payments.length === 0 ? (
        <div className="kh-card rounded-2xl p-8 text-center">
          <CreditCard
            aria-hidden="true"
            className="mx-auto size-10 text-stone-400"
          />
          <h2 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
            No payments yet
          </h2>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            Your payment records will appear here after you place a pre-order.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-3 md:hidden">
            {payments.map((payment) => (
              <article key={payment._id} className="kh-card rounded-2xl p-4 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/batches/${payment.batchId}`}
                      className="text-sm font-black text-[#12362b] hover:underline dark:text-stone-100"
                    >
                      {payment.cropName}
                    </Link>
                    <p className="mt-1 font-mono text-[11px] text-stone-500 dark:text-stone-400">
                      {payment.tranId}
                    </p>
                  </div>
                  <StatusBadge status={payment.status} />
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-[color:var(--kh-line)] pt-3">
                  <span className="font-bold text-emerald-800 dark:text-lime-300">
                    ৳{payment.amount} {payment.currency}
                  </span>
                  <span className="text-stone-500 dark:text-stone-400">
                    {payment.cardType || "SSLCommerz"} · {formatDateTime(payment.createdAt)}
                  </span>
                </div>
              </article>
            ))}
          </div>

          <div className="kh-card hidden overflow-hidden rounded-2xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[color:var(--kh-line)] bg-stone-50/80 text-[11px] font-black uppercase tracking-[0.08em] text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
                  <tr>
                    <th className="px-4 py-3.5">Crop / Batch</th>
                    <th className="px-4 py-3.5">Transaction ID</th>
                    <th className="px-4 py-3.5">Amount</th>
                    <th className="px-4 py-3.5">Method</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[color:var(--kh-line)]">
                  {payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="hover:bg-stone-50/50 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3 font-bold">
                        <Link
                          href={`/batches/${payment.batchId}`}
                          className="text-[#12362b] hover:underline dark:text-stone-100"
                        >
                          {payment.cropName}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-mono text-stone-600 dark:text-stone-300">
                        {payment.tranId}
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
                        {formatDateTime(payment.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
