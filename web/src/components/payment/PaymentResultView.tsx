"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Ban,
  CheckCircle2,
  LoaderCircle,
  XCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { fetchApiToken } from "@/lib/api-auth";
import { authClient } from "@/lib/auth-client";

export type PaymentResultVariant = "success" | "fail" | "cancel";

interface BuyerOrderSummary {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  quantityKg: number;
  totalAmount: number;
  status: string;
  paymentStatus: string;
  tranId: string;
}

interface MyOrdersResponse {
  success: boolean;
  orders: BuyerOrderSummary[];
}

export default function PaymentResultView({
  variant,
}: {
  variant: PaymentResultVariant;
}) {
  const searchParams = useSearchParams();
  const tranId = searchParams.get("tranId")?.trim() || null;
  const queryStatus = searchParams.get("status")?.trim() || null;
  const reason = searchParams.get("reason")?.trim() || null;

  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isLoggedIn = Boolean(session?.user);
  const isBuyer = session?.user.role === "user";

  const [orderLookup, setOrderLookup] = useState<{
    tranId: string | null;
    order: BuyerOrderSummary | null;
    failed: boolean;
  }>({ tranId: null, order: null, failed: false });

  const shouldLoadOrder = Boolean(tranId && isBuyer);
  const loadingOrder = shouldLoadOrder && orderLookup.tranId !== tranId;

  useEffect(() => {
    if (!shouldLoadOrder || !tranId) return;

    let cancelled = false;

    const loadOrder = async () => {
      try {
        const token = await fetchApiToken();
        const data = await apiFetch<MyOrdersResponse>("/api/orders/my", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (cancelled) return;
        const matched =
          data.orders?.find((item) => item.tranId === tranId) ?? null;

        setOrderLookup({ tranId, order: matched, failed: false });
      } catch {
        if (cancelled) return;
        setOrderLookup({ tranId, order: null, failed: true });
      }
    };

    void loadOrder();

    return () => {
      cancelled = true;
    };
  }, [shouldLoadOrder, tranId]);

  const order = orderLookup.tranId === tranId ? orderLookup.order : null;
  const isRefundPending =
    variant === "success" &&
    (queryStatus === "refund_pending" ||
      order?.paymentStatus === "refund_pending");

  const currentPath = `/payment/${variant}${tranId ? `?tranId=${encodeURIComponent(tranId)}` : ""}`;
  const backToBatchHref = order?.batchId ? `/batches/${order.batchId}` : "/batches";

  const headerConfig =
    variant === "success"
      ? isRefundPending
        ? {
            badge: "Sold out · Refund pending",
            title: "Batch sold out while paying",
            subtitle:
              "Your payment was received, but the remaining harvest stock sold out just before confirmation. Your order has been marked cancelled with refund pending.",
            icon: AlertTriangle,
            iconClass:
              "bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200",
          }
        : {
            badge: "Payment confirmed",
            title: "Your harvest pre-order is confirmed!",
            subtitle:
              "Thank you for supporting direct farm trade. Your order is locked in and the farmer group will prepare it for dispatch.",
            icon: CheckCircle2,
            iconClass:
              "bg-emerald-100 text-emerald-800 dark:bg-lime-300/15 dark:text-lime-200",
          }
      : variant === "cancel"
        ? {
            badge: "Payment cancelled",
            title: "Checkout was cancelled",
            subtitle:
              "You cancelled the payment before completion. Nothing was charged to your account.",
            icon: Ban,
            iconClass:
              "bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200",
          }
        : {
            badge: "Payment failed",
            title: "We could not complete your payment",
            subtitle:
              "The payment did not go through. Nothing was charged to your account, and you can return to the batch to try again.",
            icon: XCircle,
            iconClass:
              "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-200",
          };

  const StatusIcon = headerConfig.icon;

  return (
    <main className="relative overflow-hidden bg-[#f6f4ec] py-14 dark:bg-[#0b1410] sm:py-20">
      <div className="kh-shell max-w-2xl">
        <section className="kh-card rounded-[2rem] p-6 sm:p-10">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <span
              className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${headerConfig.iconClass}`}
            >
              <StatusIcon aria-hidden="true" className="size-7" />
            </span>
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.14em] text-stone-400 dark:text-stone-500">
                {headerConfig.badge}
              </p>
              <h1 className="kh-display mt-1 text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
                {headerConfig.title}
              </h1>
            </div>
          </div>

          <p className="mt-4 text-sm leading-6 text-stone-600 dark:text-stone-300">
            {headerConfig.subtitle}
          </p>

          {reason && variant !== "success" && (
            <p className="mt-3 rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3.5 py-2.5 text-xs font-semibold text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
              Reference reason: {reason.replaceAll("_", " ")}
            </p>
          )}

          {tranId && (
            <div className="mt-6 rounded-2xl border border-[color:var(--kh-line)] bg-stone-50/80 p-4 dark:bg-white/[0.03] sm:p-5">
              {sessionPending || loadingOrder ? (
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                  Loading order details...
                </div>
              ) : order ? (
                <dl className="grid gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-[0.12em] text-stone-400">
                      Harvest batch
                    </dt>
                    <dd className="mt-1 font-bold text-[#12362b] dark:text-stone-100">
                      {order.batchTitle} ({order.cropName})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-[0.12em] text-stone-400">
                      Quantity
                    </dt>
                    <dd className="mt-1 font-bold text-[#12362b] dark:text-stone-100">
                      {order.quantityKg} kg
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-[0.12em] text-stone-400">
                      Amount
                    </dt>
                    <dd className="mt-1 font-bold text-emerald-800 dark:text-lime-300">
                      ৳{order.totalAmount} BDT
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] font-black uppercase tracking-[0.12em] text-stone-400">
                      Transaction ID
                    </dt>
                    <dd className="mt-1 break-all font-mono font-bold text-[#12362b] dark:text-stone-100">
                      {order.tranId}
                    </dd>
                  </div>
                </dl>
              ) : (
                <div className="space-y-2 text-xs">
                  <p className="text-[10px] font-black uppercase tracking-[0.12em] text-stone-400">
                    Transaction ID
                  </p>
                  <p className="break-all font-mono font-bold text-[#12362b] dark:text-stone-100">
                    {tranId}
                  </p>
                  {!isLoggedIn && (
                    <p className="pt-1 text-stone-500 dark:text-stone-400">
                      <Link
                        href={`/login?next=${encodeURIComponent(currentPath)}`}
                        className="font-bold text-emerald-800 underline dark:text-lime-300"
                      >
                        Log in
                      </Link>{" "}
                      with your buyer account to view full order details.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {variant === "success" ? (
              <>
                <Link href="/dashboard/user/orders" className="kh-btn-primary">
                  My Orders
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <Link href="/batches" className="kh-btn-secondary">
                  Browse harvests
                </Link>
              </>
            ) : (
              <>
                <Link href={backToBatchHref} className="kh-btn-primary">
                  <ArrowLeft aria-hidden="true" className="size-4" />
                  {order?.batchId ? "Back to batch" : "Browse harvests"}
                </Link>
                <Link href="/dashboard/user/orders" className="kh-btn-secondary">
                  My Orders
                </Link>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
