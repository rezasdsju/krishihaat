"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Banknote,
  Package,
  RotateCcw,
  ShoppingBag,
  Users,
  Weight,
} from "lucide-react";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface BatchInfo {
  _id: string;
  title: string;
  cropName: string;
  district: string;
  totalKg: number;
  availableKg: number;
  status: string;
}

interface BatchOrder {
  _id: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryDistrict: string;
  deliveryAddress: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
}

export default function OperatorBatchOrdersPage() {
  const params = useParams<{ id: string }>();
  const batchId = params.id;

  const [batch, setBatch] = useState<BatchInfo | null>(null);
  const [orders, setOrders] = useState<BatchOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!batchId) return;
    let cancelled = false;

    const loadBatchOrders = async () => {
      try {
        const token = await fetchApiToken();
        const [batchRes, ordersRes] = await Promise.all([
          apiFetch<{ success: boolean; data: BatchInfo }>(
            `/api/batches/${encodeURIComponent(batchId)}`,
            { cache: "no-store" },
          ),
          apiFetch<{ success: boolean; orders: BatchOrder[] }>(
            `/api/batches/${encodeURIComponent(batchId)}/orders`,
            {
              headers: { Authorization: `Bearer ${token}` },
              cache: "no-store",
            },
          ),
        ]);

        if (cancelled) return;
        setBatch(batchRes.data);
        setOrders(ordersRes.orders ?? []);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : "Could not load buyer list for this batch.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadBatchOrders();
    return () => {
      cancelled = true;
    };
  }, [batchId, reloadKey]);

  const kgSold = batch ? Math.max(0, batch.totalKg - batch.availableKg) : 0;
  const kgLeft = batch?.availableKg ?? 0;
  const revenue = orders
    .filter((order) => order.paymentStatus === "paid")
    .reduce((sum, order) => sum + order.totalAmount, 0);

  const summaryCards = [
    { label: "Total Orders", value: String(orders.length), icon: ShoppingBag },
    { label: "Kg Sold", value: `${kgSold} kg`, icon: Weight },
    { label: "Kg Left", value: `${kgLeft} kg`, icon: Package },
    {
      label: "Revenue",
      value: `৳${revenue.toLocaleString()}`,
      icon: Banknote,
    },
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
            {batch ? batch.title : "Batch Buyers"}
          </h1>
          {batch && (
            <p className="mt-1 flex items-center gap-2 text-xs text-stone-500 dark:text-stone-400">
              <span>
                {batch.cropName} · {batch.district}
              </span>
              <StatusBadge status={batch.status} />
            </p>
          )}
        </div>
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
            {summaryCards.map((item) => {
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

          {orders.length === 0 ? (
            <div className="kh-card rounded-2xl p-8 text-center">
              <Users aria-hidden="true" className="mx-auto size-10 text-stone-400" />
              <h2 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
                No orders for this batch yet
              </h2>
              <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
                Buyers who pre-order from this batch will appear here.
              </p>
            </div>
          ) : (
            <div className="kh-card overflow-hidden rounded-2xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[color:var(--kh-line)] bg-stone-50/80 text-[11px] font-black uppercase tracking-[0.08em] text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
                    <tr>
                      <th className="px-4 py-3.5">Buyer</th>
                      <th className="px-4 py-3.5">Phone</th>
                      <th className="px-4 py-3.5">Delivery Address</th>
                      <th className="px-4 py-3.5">Kg</th>
                      <th className="px-4 py-3.5">Amount</th>
                      <th className="px-4 py-3.5">Order Status</th>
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
                        <td className="px-4 py-3 font-medium">{order.buyerPhone}</td>
                        <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                          <span className="font-bold">{order.deliveryDistrict}</span>
                          <span className="block text-[11px] text-stone-500 dark:text-stone-400">
                            {order.deliveryAddress}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold">{order.quantityKg} kg</td>
                        <td className="px-4 py-3 font-bold text-emerald-800 dark:text-lime-300">
                          ৳{order.totalAmount}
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
          )}
        </>
      )}
    </div>
  );
}
