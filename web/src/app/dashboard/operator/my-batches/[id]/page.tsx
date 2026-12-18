"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle, RotateCcw, ShoppingBag } from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface BatchOrder {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
  createdAt: string;
}

interface BatchSummary {
  _id: string;
  title: string;
  cropName: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  status: string;
  farmName: string;
  operatorName: string;
}

const money = (value: number) => `৳${value.toLocaleString()}`;

export default function OperatorBatchOrdersPage() {
  const { id } = useParams<{ id: string }>();
  const [batch, setBatch] = useState<BatchSummary | null>(null);
  const [orders, setOrders] = useState<BatchOrder[]>([]);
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
          apiFetch<{ success: boolean; data: BatchSummary }>(
            `/api/batches/${id}`,
            { cache: "no-store" },
          ),
          apiFetch<{ success: boolean; orders: BatchOrder[] }>(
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
            : "Could not load buyer orders.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id, reloadKey]);

  const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
  const kgSold = paidOrders.reduce((sum, order) => sum + order.quantityKg, 0);
  const revenue = paidOrders.reduce((sum, order) => sum + order.totalAmount, 0);
  const kgLeft = batch ? Math.max(0, batch.availableKg) : 0;

  const stats = [
    { label: "Total Orders", value: String(orders.length) },
    { label: "Kg Sold", value: `${kgSold} kg` },
    { label: "Kg Left", value: `${kgLeft} kg` },
    { label: "Revenue", value: money(revenue) },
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
            Back to My Batches
          </Link>
          <h1 className="kh-display mt-2 text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
            Buyer Orders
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
          className="kh-btn-secondary w-fit text-xs disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
              Refreshing...
            </>
          ) : (
            <>
              <RotateCcw aria-hidden="true" className="size-3.5" />
              Refresh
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
            className="kh-btn-secondary mt-4 text-xs"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="kh-card rounded-2xl p-5">
                <p className="text-xs font-bold text-stone-500 dark:text-stone-400">
                  {stat.label}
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
                Buyer Pre-Orders
              </h2>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                {orders.length} {orders.length === 1 ? "order" : "orders"} for this
                harvest
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="p-8 text-center">
                <ShoppingBag
                  aria-hidden="true"
                  className="mx-auto size-10 text-stone-400"
                />
                <h3 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
                  No pre-orders yet
                </h3>
                <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                  Buyers who pre-order this harvest will appear here.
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
                            District:
                          </span>{" "}
                          {order.deliveryDistrict || "—"}
                        </p>
                        <p className="break-words">
                          <span className="font-semibold text-stone-600 dark:text-stone-300">
                            Address:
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
                        <th className="px-4 py-3.5">Buyer</th>
                        <th className="px-4 py-3.5">Phone</th>
                        <th className="px-4 py-3.5">District</th>
                        <th className="px-4 py-3.5">Address</th>
                        <th className="px-4 py-3.5">Qty</th>
                        <th className="px-4 py-3.5">Amount</th>
                        <th className="px-4 py-3.5">Order</th>
                        <th className="px-4 py-3.5">Payment</th>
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
