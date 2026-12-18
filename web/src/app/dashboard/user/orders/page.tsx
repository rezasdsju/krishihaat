"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, RotateCcw, ShoppingBag } from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface BuyerOrder {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  farmName: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
}

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "confirmed", label: "Confirmed" },
  { value: "dispatched", label: "Dispatched" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "failed", label: "Failed" },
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

export default function UserOrdersPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      try {
        const token = await fetchApiToken();
        const data = await apiFetch<{ success: boolean; orders: BuyerOrder[] }>(
          "/api/orders/my",
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          },
        );
        if (cancelled) return;
        setOrders(data.orders ?? []);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : "Could not load your orders.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadOrders();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const filteredOrders =
    statusFilter === "all"
      ? orders
      : orders.filter((order) => order.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
            My Pre-Orders
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Track order status, harvest dates, and payment status.
          </p>
        </div>
        <Link href="/batches" className="kh-btn-primary w-fit text-xs">
          Browse Harvests
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => setStatusFilter(filter.value)}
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
              className="kh-card h-20 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]"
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
      ) : filteredOrders.length === 0 ? (
        <div className="kh-card rounded-2xl p-8 text-center">
          <ShoppingBag
            aria-hidden="true"
            className="mx-auto size-10 text-stone-400"
          />
          <h2 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
            No matching orders
          </h2>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            {orders.length === 0
              ? "Place your first harvest pre-order from the marketplace."
              : "Try another status filter to see your other orders."}
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-3 md:hidden">
            {filteredOrders.map((order) => (
              <article key={order._id} className="kh-card rounded-2xl p-4">
                <div className="flex items-start gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={order.image}
                    alt={order.batchTitle}
                    className="size-16 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/batches/${order.batchId}`}
                      className="block truncate text-sm font-black text-[#12362b] hover:underline dark:text-stone-100"
                    >
                      {order.batchTitle}
                    </Link>
                    <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                      {order.farmName}
                    </p>
                    <p className="mt-1 text-xs font-bold text-[#12362b] dark:text-stone-200">
                      {order.quantityKg} kg · ৳{order.totalAmount}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[color:var(--kh-line)] pt-3 text-xs">
                  <span className="text-stone-500 dark:text-stone-400">
                    Harvest: {formatDate(order.harvestDate)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <StatusBadge status={order.status} />
                    <StatusBadge status={order.paymentStatus} />
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="kh-card hidden overflow-hidden rounded-2xl md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[color:var(--kh-line)] bg-stone-50/80 text-[11px] font-black uppercase tracking-[0.08em] text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
                  <tr>
                    <th className="px-4 py-3.5">Harvest Batch</th>
                    <th className="px-4 py-3.5">Farm</th>
                    <th className="px-4 py-3.5">Qty</th>
                    <th className="px-4 py-3.5">Total</th>
                    <th className="px-4 py-3.5">Harvest Date</th>
                    <th className="px-4 py-3.5">Order Status</th>
                    <th className="px-4 py-3.5">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[color:var(--kh-line)]">
                  {filteredOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-stone-50/50 dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <Link
                          href={`/batches/${order.batchId}`}
                          className="flex items-center gap-3 font-bold text-[#12362b] hover:underline dark:text-stone-100"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={order.image}
                            alt={order.batchTitle}
                            className="size-10 shrink-0 rounded-lg object-cover"
                          />
                          <span className="max-w-52 truncate">{order.batchTitle}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                        {order.farmName}
                      </td>
                      <td className="px-4 py-3 font-bold">{order.quantityKg} kg</td>
                      <td className="px-4 py-3 font-bold text-emerald-800 dark:text-lime-300">
                        ৳{order.totalAmount}
                      </td>
                      <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                        {formatDate(order.harvestDate)}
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
          </div>
        </>
      )}
    </div>
  );
}
