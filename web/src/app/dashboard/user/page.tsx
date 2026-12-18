"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Banknote,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  Weight,
} from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface BuyerOrder {
  _id: string;
  batchTitle: string;
  cropName: string;
  farmName: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
}

export default function UserDashboardOverviewPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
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
            : "Could not load your dashboard overview.",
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

  const paidOrders = orders.filter((order) => order.paymentStatus === "paid");
  const totalOrders = orders.length;
  const activeOrders = orders.filter(
    (order) => order.status === "confirmed" || order.status === "dispatched",
  ).length;
  const totalKgPurchased = paidOrders.reduce(
    (sum, order) => sum + order.quantityKg,
    0,
  );
  const totalSpent = paidOrders.reduce(
    (sum, order) => sum + order.totalAmount,
    0,
  );

  const stats = [
    { label: "Total Orders", value: String(totalOrders), icon: ShoppingBag },
    { label: "Active Orders", value: String(activeOrders), icon: PackageCheck },
    {
      label: "Total Kg Purchased",
      value: `${totalKgPurchased} kg`,
      icon: Weight,
    },
    {
      label: "Total Spent",
      value: `৳${totalSpent.toLocaleString()}`,
      icon: Banknote,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
            Buyer Overview
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Track your pre-orders, active harvests, and spending in one place.
          </p>
        </div>
        <Link href="/batches" className="kh-btn-primary w-fit text-xs">
          Browse Harvests
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>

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
            {stats.map((item) => {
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
                </div>
              );
            })}
          </div>

          <section className="kh-card rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-black text-[#12362b] dark:text-stone-100">
                Recent Orders
              </h2>
              <Link
                href="/dashboard/user/orders"
                className="text-xs font-bold text-emerald-800 hover:underline dark:text-lime-300"
              >
                View all orders
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="mt-4 text-sm text-stone-500 dark:text-stone-400">
                You have not placed any pre-orders yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[color:var(--kh-line)]">
                {orders.slice(0, 3).map((order) => (
                  <li
                    key={order._id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#12362b] dark:text-stone-100">
                        {order.batchTitle}
                      </p>
                      <p className="mt-0.5 text-stone-500 dark:text-stone-400">
                        {order.farmName} · {order.quantityKg} kg · ৳{order.totalAmount}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={order.status} />
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
