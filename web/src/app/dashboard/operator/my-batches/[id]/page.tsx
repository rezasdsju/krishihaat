"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, LoaderCircle, RotateCcw, ShoppingBag } from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import type { OperatorBatchOrder, OperatorBatchSummary } from "@/types/dashboard";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

const money = (value: number) => `৳${value.toLocaleString()}`;

export default function OperatorBatchOrdersPage() {
  const { id } = useParams<{ id: string }>();
  const t = useTranslations("OperatorBatchOrders");
  const [batch, setBatch] = useState<OperatorBatchSummary | null>(null);
  const [orders, setOrders] = useState<OperatorBatchOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!id) return;

    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);

      try {
        const token = await fetchApiToken();

        const [batchResponse, ordersResponse] = await Promise.all([
          apiFetch<{ success: boolean; data: OperatorBatchSummary }>(
            `/api/batches/${id}`,
            { cache: "no-store" },
          ),
          apiFetch<{ success: boolean; orders: OperatorBatchOrder[] }>(
            `/api/batches/${id}/orders`,
            {
              headers: { Authorization: `Bearer ${token}` },
              cache: "no-store",
            },
          ),
        ]);

        if (cancelled) return;

        setBatch(batchResponse.data ?? null);
        setOrders(ordersResponse.orders ?? []);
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
    })();

    return () => {
      cancelled = true;
    };
  }, [id, reloadKey, t]);

  const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
  const kgSold = paidOrders.reduce((sum, order) => sum + order.quantityKg, 0);
  const revenue = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  const kgLeft = batch ? Math.max(0, batch.availableKg) : 0;

  const stats = [
    { key: "statTotalOrders", value: String(orders.length) },
    { key: "statKgSold", value: `${kgSold} kg` },
    { key: "statKgLeft", value: `${kgLeft} kg` },
    { key: "statRevenue", value: money(revenue) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard/operator/my-batches"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:underline dark:text-lime-300"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            {t("back")}
          </Link>
          <h1 className="kh-display mt-2 text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
            {t("title")}
          </h1>
          {batch && (
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
              {batch.title} · {batch.cropName} · {batch.district}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
          disabled={loading}
          className="cursor-pointer disabled:cursor-not-allowed kh-btn-secondary w-fit text-xs disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
              {t("refreshing")}
            </>
          ) : (
            <>
              <RotateCcw aria-hidden="true" className="size-3.5" />
              {t("refresh")}
            </>
          )}
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="kh-card h-24 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]"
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
            onClick={() => setReloadKey((key) => key + 1)}
            className="cursor-pointer kh-btn-secondary mt-4 text-xs"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            {t("tryAgain")}
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.key} className="kh-card rounded-2xl p-5">
                <p className="text-xs font-bold text-stone-500 dark:text-stone-400">
                  {t(stat.key)}
                </p>
                <p className="kh-display mt-3 text-2xl font-bold text-[#12362b] dark:text-stone-50">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>

          <div className="kh-card overflow-hidden rounded-2xl">
            <div className="border-b border-[color:var(--kh-line)] px-5 py-4">
              <h2 className="text-base font-black text-[#12362b] dark:text-stone-100">
                {t("sectionTitle")}
              </h2>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                {t("ordersCount", { count: orders.length })}
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="p-8 text-center">
                <ShoppingBag
                  aria-hidden="true"
                  className="mx-auto size-10 text-stone-400"
                />
                <h3 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
                  {t("emptyTitle")}
                </h3>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  {t("emptyText")}
                </p>
              </div>
            ) : (
              <>
                <div className="grid gap-3 md:hidden">
                  {orders.map((order) => (
                    <article
                      key={order._id}
                      className="border-b border-[color:var(--kh-line)] p-4 last:border-b-0"
                    >
                      <div className="flex items-start gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={order.image}
                          alt={order.batchTitle}
                          className="size-14 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-black text-[#12362b] dark:text-stone-100">
                            {order.buyerName}
                          </p>
                          <p className="text-xs text-stone-500 dark:text-stone-400">
                            {order.buyerPhone}
                          </p>
                          <p className="mt-1 text-xs font-bold text-[#12362b] dark:text-stone-200">
                            {order.quantityKg} kg · {money(order.totalAmount)}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 space-y-1.5 border-t border-[color:var(--kh-line)] pt-3 text-xs text-stone-500 dark:text-stone-400">
                        <p>
                          <span className="font-semibold text-stone-600 dark:text-stone-300">
                            {t("labelDistrict")}
                          </span>{" "}
                          {order.deliveryDistrict || "—"}
                        </p>
                        <p className="break-words">
                          <span className="font-semibold text-stone-600 dark:text-stone-300">
                            {t("labelAddress")}
                          </span>{" "}
                          {order.deliveryAddress || "—"}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <StatusBadge status={order.status} />
                          <StatusBadge status={order.paymentStatus} />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[color:var(--kh-line)] bg-stone-50/80 text-[11px] font-black uppercase tracking-[0.08em] text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
                      <tr>
                        <th className="px-4 py-3.5">{t("colBuyer")}</th>
                        <th className="px-4 py-3.5">{t("colPhone")}</th>
                        <th className="px-4 py-3.5">{t("colDistrict")}</th>
                        <th className="px-4 py-3.5">{t("colAddress")}</th>
                        <th className="px-4 py-3.5">{t("colQty")}</th>
                        <th className="px-4 py-3.5">{t("colAmount")}</th>
                        <th className="px-4 py-3.5">{t("colOrder")}</th>
                        <th className="px-4 py-3.5">{t("colPayment")}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[color:var(--kh-line)]">
                      {orders.map((order) => (
                        <tr
                          key={order._id}
                          className="hover:bg-stone-50/50 dark:hover:bg-white/[0.02]"
                        >
                          <td className="px-4 py-3">
                            <p className="font-bold text-[#12362b] dark:text-stone-100">
                              {order.buyerName}
                            </p>
                            <p className="text-[11px] text-stone-500 dark:text-stone-400">
                              {order.buyerEmail}
                            </p>
                          </td>
                          <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                            {order.buyerPhone || "—"}
                          </td>
                          <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                            {order.deliveryDistrict || "—"}
                          </td>
                          <td className="max-w-56 px-4 py-3 text-stone-600 dark:text-stone-300">
                            {order.deliveryAddress || "—"}
                          </td>
                          <td className="px-4 py-3 font-bold">
                            {order.quantityKg} kg
                          </td>
                          <td className="px-4 py-3 font-bold text-emerald-800 dark:text-lime-300">
                            {money(order.totalAmount)}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={order.status} />
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={order.paymentStatus} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
