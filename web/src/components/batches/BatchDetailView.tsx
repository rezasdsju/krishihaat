"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  CalendarDays,
  ChevronDown,
  CreditCard,
  Leaf,
  LoaderCircle,
  MapPin,
  Minus,
  PackageCheck,
  Phone,
  Plus,
  ShieldCheck,
  Sprout,
  Store,
  Truck,
  Users,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import AuthToast, {
  type AuthToastState,
  type AuthToastTone,
} from "@/components/auth/AuthToast";
import { BANGLADESH_DISTRICTS } from "@/data/districts";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";
import { authClient } from "@/lib/auth-client";
import type { Batch } from "@/types/batch";

const BD_PHONE_PATTERN = /^(?:\+8801|01)[3-9]\d{8}$/;

interface CreateOrderResponse {
  success: boolean;
  data: {
    order: { _id: string; tranId: string; totalAmount: number };
    gatewayUrl: string;
  };
}

interface BatchDetailViewProps {
  batch: Batch;
}

export default function BatchDetailView({ batch }: BatchDetailViewProps) {
  const locale = useLocale() === "bn" ? "bn" : "en";
  const reduceMotion = useReducedMotion();
  const t = useTranslations("BatchDetail");

  const { data: session, isPending: sessionPending } = authClient.useSession();
  const isLoggedIn = Boolean(session?.user);
  const isBuyer = session?.user.role === "user";

  const [quantityInput, setQuantityInput] = useState(String(batch.minOrderKg));
  const [currentTime, setCurrentTime] = useState(0);
  const [editedPhone, setEditedPhone] = useState<string | null>(null);
  const [editedDistrict, setEditedDistrict] = useState<string | null>(null);
  const [editedAddress, setEditedAddress] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<{
    buyerPhone?: string;
    deliveryDistrict?: string;
    deliveryAddress?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<AuthToastState | null>(null);
  const toastId = useRef(1);

  const buyerPhone = editedPhone ?? session?.user.phone ?? "";
  const deliveryDistrict = editedDistrict ?? session?.user.district ?? "";
  const deliveryAddress = editedAddress ?? session?.user.address ?? "";

  const showToast = useCallback(
    (tone: AuthToastTone, title: string, description?: string) => {
      setToast({ id: toastId.current++, tone, title, description });
    },
    [],
  );

  const dismissToast = useCallback((id: number) => {
    setToast((current) => (current?.id === id ? null : current));
  }, []);
  const parsedQuantity = Number(quantityInput);
  const quantityValid =
    Number.isInteger(parsedQuantity) &&
    parsedQuantity >= batch.minOrderKg &&
    parsedQuantity <= batch.stock;

  useEffect(() => {
    const syncTime = () => setCurrentTime(Date.now());
    const initial = window.setTimeout(syncTime, 0);
    const interval = window.setInterval(syncTime, 60_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, []);

  const harvestPassed =
    currentTime > 0 && new Date(batch.harvestDate).getTime() <= currentTime;
  const soldOut = batch.stock <= 0;
  const orderable =
    batch.status === "open" && !harvestPassed && batch.stock >= batch.minOrderKg;
  const stockPercent = Math.max(
    0,
    Math.min(100, Math.round((batch.stock / Math.max(batch.totalKg, 1)) * 100)),
  );

  const subtotal = quantityValid ? parsedQuantity * batch.price : 0;
  const total = quantityValid ? subtotal + batch.deliveryCharge : 0;

  const setSafeQuantity = (value: number) => {
    const clamped = Math.min(batch.stock, Math.max(batch.minOrderKg, value));
    setQuantityInput(Number.isFinite(clamped) ? String(clamped) : String(batch.minOrderKg));
  };

  const operatorInitials = useMemo(
    () =>
      batch.operator.en
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join(""),
    [batch.operator.en],
  );

  const validateDeliveryForm = () => {
    const nextErrors: {
      buyerPhone?: string;
      deliveryDistrict?: string;
      deliveryAddress?: string;
    } = {};

    const cleanPhone = buyerPhone.trim().replace(/[\s-]/g, "");
    if (!cleanPhone) {
      nextErrors.buyerPhone = t("phoneRequired");
    } else if (!BD_PHONE_PATTERN.test(cleanPhone)) {
      nextErrors.buyerPhone = t("phoneInvalid");
    }

    if (!deliveryDistrict.trim()) {
      nextErrors.deliveryDistrict = t("districtRequired");
    }

    if (!deliveryAddress.trim()) {
      nextErrors.deliveryAddress = t("addressRequired");
    }

    setFormErrors(nextErrors);
    return (
      !nextErrors.buyerPhone &&
      !nextErrors.deliveryDistrict &&
      !nextErrors.deliveryAddress
    );
  };

  const handleOrderSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !orderable || !isBuyer) return;

    const deliveryOk = validateDeliveryForm();
    if (!quantityValid || !deliveryOk) {
      showToast(
        "error",
        t("orderErrorTitle"),
        !quantityValid
          ? t("quantityError", { min: batch.minOrderKg, max: batch.stock })
          : undefined,
      );
      return;
    }

    setSubmitting(true);
    try {
      const token = await fetchApiToken();
      const response = await apiFetch<CreateOrderResponse>("/api/orders", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          batchId: String(batch.id),
          quantityKg: parsedQuantity,
          buyerPhone: buyerPhone.trim().replace(/[\s-]/g, ""),
          deliveryDistrict: deliveryDistrict.trim(),
          deliveryAddress: deliveryAddress.trim(),
        }),
      });

      const gatewayUrl = response.data?.gatewayUrl;
      if (!gatewayUrl) {
        throw new Error("Payment gateway URL was not returned.");
      }

      showToast("success", t("orderRedirectTitle"), t("redirectingToPayment"));
      window.location.assign(gatewayUrl);
    } catch (error) {
      const message =
        error instanceof ApiAuthError || error instanceof ApiError
          ? error.message
          : "Unable to connect to the order service. Please try again.";
      showToast("error", t("orderErrorTitle"), message);
      setSubmitting(false);
    }
  };

  return (
    <main className="relative overflow-hidden bg-[#f6f4ec] pb-16 pt-6 dark:bg-[#0b1410] sm:pb-20 lg:pb-24">
      <AuthToast toast={toast} onDismiss={dismissToast} />
      <div
        aria-hidden="true"
        className="kh-glow pointer-events-none absolute right-[-8%] top-0 size-[28rem] rounded-full text-lime-300/20 dark:text-lime-300/[0.035]"
      />
      <div className="kh-shell relative">
        <Link
          href="/batches"
          className="group inline-flex items-center gap-2 rounded-full border border-[color:var(--kh-line)] bg-white/60 px-3.5 py-2 text-xs font-bold text-stone-600 backdrop-blur transition hover:border-emerald-600/30 hover:text-emerald-800 dark:bg-white/[0.04] dark:text-stone-300 dark:hover:text-lime-200"
        >
          <ArrowLeft
            aria-hidden="true"
            className="size-3.5 transition-transform group-hover:-translate-x-0.5"
          />
          {t("back")}
        </Link>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.12fr_0.88fr] xl:gap-12">
          <div>
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="group relative aspect-[16/10] overflow-hidden rounded-[2rem] bg-stone-200 shadow-[0_36px_80px_-44px_rgba(12,43,32,0.65)] dark:bg-[#16261d]"
            >
              <Image
                src={batch.image}
                alt={batch.title[locale]}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className={`object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04] ${
                  soldOut ? "grayscale-[0.5]" : ""
                }`}
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#04120c]/65 via-transparent to-black/15" />

              <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3 sm:inset-x-5 sm:top-5">
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/25 bg-white/90 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.08em] text-[#103c2c] shadow-sm backdrop-blur-md dark:bg-[#0d1a13]/90 dark:text-lime-200">
                    {batch.crop[locale]}
                  </span>
                  <span className="rounded-full border border-white/20 bg-black/30 px-3.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
                    {batch.category[locale]}
                  </span>
                </div>
                {soldOut ? (
                  <span className="rounded-full bg-rose-600 px-3.5 py-1.5 text-[11px] font-black uppercase tracking-[0.08em] text-white shadow-lg">
                    {t("soldOut")}
                  </span>
                ) : orderable ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-300/30 bg-lime-300/20 px-3.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
                    <span className="size-1.5 rounded-full bg-lime-300" />
                    {t("openNow")}
                  </span>
                ) : (
                  <span className="rounded-full border border-amber-300/30 bg-amber-300/20 px-3.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
                    {t("orderClosed")}
                  </span>
                )}
              </div>

              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center gap-2 sm:inset-x-5 sm:bottom-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur-md">
                  <MapPin aria-hidden="true" className="size-3.5 text-lime-300" />
                  {batch.district[locale]}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur-md">
                  <CalendarDays aria-hidden="true" className="size-3.5 text-lime-300" />
                  {t("harvestDate")}: {batch.date[locale]}
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="mt-7"
            >
              <p className="kh-eyebrow">{t("harvestInfo")}</p>
              <h1 className="kh-display mt-3 text-[clamp(2.2rem,5vw,3.65rem)] font-bold leading-[1.05] text-[#12362b] dark:text-stone-50">
                {batch.title[locale]}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-stone-500 dark:text-stone-400">
                <span className="inline-flex items-center gap-1.5">
                  <Store aria-hidden="true" className="size-4 text-emerald-700 dark:text-lime-300" />
                  {batch.farm[locale]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sprout aria-hidden="true" className="size-4 text-emerald-700 dark:text-lime-300" />
                  {batch.operator[locale]}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Leaf aria-hidden="true" className="size-4 text-emerald-700 dark:text-lime-300" />
                  {batch.category[locale]}
                </span>
              </div>

              <p className="mt-5 max-w-2xl text-[15px] leading-8 text-stone-600 dark:text-stone-400">
                {batch.description[locale]}
              </p>

              <div className="mt-8">
                <h2 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50">
                  {t("harvestInfo")}
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {[
                    {
                      icon: CalendarDays,
                      label: t("harvestDate"),
                      value: batch.date[locale],
                    },
                    {
                      icon: PackageCheck,
                      label: t("minOrder"),
                      value: `${batch.minOrderKg} kg`,
                    },
                    {
                      icon: Truck,
                      label: t("deliveryCharge"),
                      value: `৳${batch.deliveryCharge}`,
                    },
                    {
                      icon: Sprout,
                      label: t("harvestInfo"),
                      value: `${batch.stock} / ${batch.totalKg} kg`,
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="kh-card rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-1"
                      >
                        <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
                          <Icon aria-hidden="true" className="size-4.5" />
                        </span>
                        <dt className="mt-3 text-[10px] font-black uppercase tracking-[0.12em] text-stone-400 dark:text-stone-500">
                          {item.label}
                        </dt>
                        <dd className="mt-1 text-sm font-black text-[#12362b] dark:text-stone-100">
                          {item.value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>

              <div className="kh-card mt-8 rounded-[1.75rem] p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#103c2c] text-sm font-black text-lime-200 shadow-lg dark:bg-lime-300 dark:text-[#0c2b20]">
                      {operatorInitials}
                    </span>
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-[0.14em] text-stone-400 dark:text-stone-500">
                        {t("operator")}
                      </p>
                      <h3 className="mt-0.5 text-base font-black text-[#12362b] dark:text-stone-100">
                        {batch.operator[locale]}
                      </h3>
                      <p className="mt-1 text-xs font-semibold text-stone-500 dark:text-stone-400">
                        {batch.farm[locale]} · {batch.district[locale]}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-emerald-700/15 bg-emerald-50 px-3 py-1.5 text-[10.5px] font-black text-emerald-800 dark:border-lime-300/15 dark:bg-lime-300/10 dark:text-lime-200">
                    <BadgeCheck aria-hidden="true" className="size-3.5" />
                    {t("verifiedOperator")}
                  </span>
                </div>
                <p className="mt-4 border-t border-[color:var(--kh-line)] pt-4 text-xs leading-6 text-stone-500 dark:text-stone-400">
                  {t("onlyBuyers")}
                </p>
              </div>
            </motion.div>
          </div>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 28, rotateY: 4 }}
              animate={{ opacity: 1, y: 0, rotateY: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
              className="kh-card overflow-hidden rounded-[2rem]"
              style={{ transformStyle: "preserve-3d" }}
            >
              <div className="relative overflow-hidden bg-[#0c2b20] p-5 text-white sm:p-6 dark:bg-[#102c21]">
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-50" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-12 size-40 rounded-full bg-lime-300/15 blur-2xl"
                />
                <div className="relative flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10.5px] font-black uppercase tracking-[0.14em] text-lime-200">
                      {t("reserveTitle")}
                    </p>
                    <p className="mt-2 flex items-baseline gap-1.5">
                      <span className="kh-display text-4xl font-bold text-lime-300 sm:text-5xl">
                        ৳{batch.price}
                      </span>
                      <span className="text-xs font-semibold text-emerald-50/60">
                        {t("pricePerKg")}
                      </span>
                    </p>
                  </div>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-lime-200 backdrop-blur">
                    <ShoppingBasketIcon />
                  </span>
                </div>

                <div className="relative mt-5">
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span className="text-emerald-50/80">
                      {t("availableOf", { available: batch.stock, total: batch.totalKg })}
                    </span>
                    <span className="text-lime-300">
                      {t("soldPercent", { percent: stockPercent })}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={reduceMotion ? false : { width: 0 }}
                      animate={{ width: `${stockPercent}%` }}
                      transition={{ duration: 1, delay: 0.35, ease: "easeOut" }}
                      className="h-full rounded-full bg-linear-to-r from-lime-400 to-lime-200"
                    />
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-6">
                <p className="text-xs leading-6 text-stone-500 dark:text-stone-400">
                  {t("reserveSubtitle")}
                </p>

                {orderable ? (
                  <>
                    <div className="mt-5">
                      <div className="flex items-center justify-between">
                        <label
                          htmlFor="order-quantity"
                          className="text-xs font-black uppercase tracking-[0.1em] text-[#12362b] dark:text-stone-200"
                        >
                          {t("quantity")}
                        </label>
                        <span className="text-[10.5px] font-semibold text-stone-400 dark:text-stone-500">
                          max {batch.stock} kg
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setSafeQuantity((Number.isFinite(parsedQuantity) ? parsedQuantity : batch.minOrderKg) - 1)}
                          className="cursor-pointer flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[color:var(--kh-line)] bg-stone-50 text-[#12362b] transition hover:border-emerald-600/40 hover:bg-emerald-50 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:bg-white/10"
                        >
                          <Minus aria-hidden="true" className="size-4" />
                        </button>
                        <input
                          id="order-quantity"
                          type="number"
                          inputMode="numeric"
                          min={batch.minOrderKg}
                          max={batch.stock}
                          step={1}
                          value={quantityInput}
                          onChange={(event) => setQuantityInput(event.target.value)}
                          onBlur={() => {
                            if (!quantityValid) setSafeQuantity(parsedQuantity || batch.minOrderKg);
                          }}
                          aria-invalid={!quantityValid}
                          aria-describedby="quantity-hint"
                          className="h-12 min-w-0 flex-1 rounded-2xl border border-[color:var(--kh-line)] bg-stone-50 text-center text-lg font-black text-[#12362b] outline-none transition focus:border-emerald-600/50 focus:ring-4 focus:ring-emerald-600/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-lime-300/40 dark:focus:ring-lime-300/10"
                        />
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => setSafeQuantity((Number.isFinite(parsedQuantity) ? parsedQuantity : batch.minOrderKg) + 1)}
                          className="cursor-pointer flex size-12 shrink-0 items-center justify-center rounded-2xl border border-[color:var(--kh-line)] bg-stone-50 text-[#12362b] transition hover:border-emerald-600/40 hover:bg-emerald-50 dark:bg-white/[0.04] dark:text-stone-200 dark:hover:bg-white/10"
                        >
                          <Plus aria-hidden="true" className="size-4" />
                        </button>
                      </div>
                      <p
                        id="quantity-hint"
                        className={`mt-2 text-[11px] font-medium ${
                          quantityValid
                            ? "text-stone-400 dark:text-stone-500"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {quantityValid
                          ? t("quantityHint", { min: batch.minOrderKg })
                          : t("quantityError", {
                              min: batch.minOrderKg,
                              max: batch.stock,
                            })}
                      </p>
                    </div>

                    <div className="mt-5 space-y-2.5 rounded-2xl bg-stone-50 p-4 text-xs dark:bg-white/[0.035]">
                      <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
                        <span>
                          {t("estimatedSubtotal")} ({quantityValid ? parsedQuantity : 0} kg × ৳{batch.price})
                        </span>
                        <span className="font-bold text-[#12362b] dark:text-stone-200">
                          ৳{subtotal}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-stone-500 dark:text-stone-400">
                        <span>{t("estimatedDelivery")}</span>
                        <span className="font-bold text-[#12362b] dark:text-stone-200">
                          ৳{batch.deliveryCharge}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-[color:var(--kh-line)] pt-2.5 text-sm">
                        <span className="font-black text-[#12362b] dark:text-stone-100">
                          {t("estimatedTotal")}
                        </span>
                        <span className="kh-display text-xl font-bold text-emerald-800 dark:text-lime-300">
                          ৳{quantityValid ? total : 0}
                        </span>
                      </div>
                    </div>

                    {sessionPending ? (
                      <div className="mt-5 flex min-h-13 items-center justify-center gap-2 rounded-full border border-[color:var(--kh-line)] bg-stone-50 px-4 text-xs font-bold text-stone-500 dark:bg-white/[0.04] dark:text-stone-300">
                        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                        {t("checkingSession")}
                      </div>
                    ) : !isLoggedIn ? (
                      <Link
                        href={`/login?next=${encodeURIComponent(`/batches/${batch.id}`)}`}
                        className="kh-btn-primary kh-shine mt-5 min-h-13 w-full text-sm"
                      >
                        {t("loginToOrder")}
                        <ArrowRight aria-hidden="true" className="size-4" />
                      </Link>
                    ) : !isBuyer ? (
                      <div className="mt-5 space-y-3">
                        <div className="rounded-2xl border border-amber-300/60 bg-amber-50 p-3.5 text-xs leading-5 text-amber-900 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100">
                          {t("onlyBuyers")}
                        </div>
                        <button
                          type="button"
                          disabled
                          className="inline-flex min-h-13 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-stone-200 px-6 text-sm font-black text-stone-500 dark:bg-white/10 dark:text-stone-400"
                        >
                          {t("preOrder")}
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleOrderSubmit} noValidate className="mt-5 space-y-3.5">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="order-buyer-name"
                              className="text-[11px] font-black uppercase tracking-[0.08em] text-[#12362b] dark:text-stone-300"
                            >
                              {t("buyerName")}
                            </label>
                            <input
                              id="order-buyer-name"
                              type="text"
                              readOnly
                              value={session?.user.name ?? ""}
                              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-100/80 px-3 text-xs font-semibold text-stone-600 outline-none dark:bg-white/[0.03] dark:text-stone-300"
                            />
                          </div>
                          <div>
                            <label
                              htmlFor="order-buyer-email"
                              className="text-[11px] font-black uppercase tracking-[0.08em] text-[#12362b] dark:text-stone-300"
                            >
                              {t("buyerEmail")}
                            </label>
                            <input
                              id="order-buyer-email"
                              type="email"
                              readOnly
                              value={session?.user.email ?? ""}
                              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-100/80 px-3 text-xs font-semibold text-stone-600 outline-none dark:bg-white/[0.03] dark:text-stone-300"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="order-buyer-phone"
                            className="text-[11px] font-black uppercase tracking-[0.08em] text-[#12362b] dark:text-stone-300"
                          >
                            {t("buyerPhone")}
                          </label>
                          <div className="relative mt-1.5">
                            <Phone
                              aria-hidden="true"
                              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400"
                            />
                            <input
                              id="order-buyer-phone"
                              type="tel"
                              value={buyerPhone}
                              onChange={(event) => {
                                setEditedPhone(event.target.value);
                                if (formErrors.buyerPhone) {
                                  setFormErrors((prev) => ({ ...prev, buyerPhone: undefined }));
                                }
                              }}
                              placeholder={t("phonePlaceholder")}
                              aria-invalid={Boolean(formErrors.buyerPhone)}
                              className="h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 pl-9 pr-3 text-xs font-semibold text-[color:var(--kh-ink)] outline-none transition focus:border-emerald-600/50 focus:ring-4 focus:ring-emerald-600/10 dark:bg-white/[0.04] dark:focus:border-lime-300/40 dark:focus:ring-lime-300/10"
                            />
                          </div>
                          {formErrors.buyerPhone && (
                            <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {formErrors.buyerPhone}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="order-delivery-district"
                            className="text-[11px] font-black uppercase tracking-[0.08em] text-[#12362b] dark:text-stone-300"
                          >
                            {t("deliveryDistrict")}
                          </label>
                          <div className="relative mt-1.5">
                            <MapPin
                              aria-hidden="true"
                              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-stone-400"
                            />
                            <select
                              id="order-delivery-district"
                              value={deliveryDistrict}
                              onChange={(event) => {
                                setEditedDistrict(event.target.value);
                                if (formErrors.deliveryDistrict) {
                                  setFormErrors((prev) => ({
                                    ...prev,
                                    deliveryDistrict: undefined,
                                  }));
                                }
                              }}
                              aria-invalid={Boolean(formErrors.deliveryDistrict)}
                              className="h-11 w-full appearance-none rounded-xl border border-[color:var(--kh-line)] bg-stone-50 pl-9 pr-8 text-xs font-semibold text-[color:var(--kh-ink)] outline-none transition focus:border-emerald-600/50 focus:ring-4 focus:ring-emerald-600/10 dark:bg-[#112018] dark:focus:border-lime-300/40 dark:focus:ring-lime-300/10"
                            >
                              <option value="">{t("districtPlaceholder")}</option>
                              {BANGLADESH_DISTRICTS.map((districtName) => (
                                <option key={districtName} value={districtName}>
                                  {districtName}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              aria-hidden="true"
                              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-stone-400"
                            />
                          </div>
                          {formErrors.deliveryDistrict && (
                            <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {formErrors.deliveryDistrict}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="order-delivery-address"
                            className="text-[11px] font-black uppercase tracking-[0.08em] text-[#12362b] dark:text-stone-300"
                          >
                            {t("deliveryAddress")}
                          </label>
                          <textarea
                            id="order-delivery-address"
                            rows={2}
                            maxLength={500}
                            value={deliveryAddress}
                            onChange={(event) => {
                              setEditedAddress(event.target.value);
                              if (formErrors.deliveryAddress) {
                                setFormErrors((prev) => ({
                                  ...prev,
                                  deliveryAddress: undefined,
                                }));
                              }
                            }}
                            placeholder={t("addressPlaceholder")}
                            aria-invalid={Boolean(formErrors.deliveryAddress)}
                            className="mt-1.5 w-full resize-none rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 py-2.5 text-xs font-semibold text-[color:var(--kh-ink)] outline-none transition focus:border-emerald-600/50 focus:ring-4 focus:ring-emerald-600/10 dark:bg-white/[0.04] dark:focus:border-lime-300/40 dark:focus:ring-lime-300/10"
                          />
                          {formErrors.deliveryAddress && (
                            <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                              {formErrors.deliveryAddress}
                            </p>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={submitting || !quantityValid}
                          className="cursor-pointer kh-btn-primary kh-shine min-h-13 w-full text-sm disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {submitting ? (
                            <>
                              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                              {t("submittingOrder")}
                            </>
                          ) : (
                            <>
                              {t("preOrder")}
                              <ArrowRight aria-hidden="true" className="size-4" />
                            </>
                          )}
                        </button>
                      </form>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-semibold text-stone-400 dark:text-stone-500">
                      <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck aria-hidden="true" className="size-3.5 text-emerald-700 dark:text-lime-300" />
                        {t("secureNote")}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--kh-line)] px-2.5 py-1.5 text-[10px] font-bold text-stone-500 dark:text-stone-400">
                        <CreditCard aria-hidden="true" className="size-3.5 text-emerald-700 dark:text-lime-300" />
                        SSLCommerz sandbox
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--kh-line)] px-2.5 py-1.5 text-[10px] font-bold text-stone-500 dark:text-stone-400">
                        <Users aria-hidden="true" className="size-3.5 text-emerald-700 dark:text-lime-300" />
                        Buyers only
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="mt-5">
                    <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs leading-6 text-rose-700 dark:border-rose-400/20 dark:bg-rose-400/10 dark:text-rose-200">
                      <strong className="block text-sm font-black">
                        {soldOut ? t("soldOut") : t("orderClosed")}
                      </strong>
                      {soldOut ? t("soldOutNote") : t("orderClosedNote")}
                    </div>
                    <button
                      type="button"
                      disabled
                      className="mt-5 inline-flex min-h-13 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-stone-200 px-6 text-sm font-black text-stone-500 dark:bg-white/10 dark:text-stone-400"
                    >
                      {soldOut ? t("soldOut") : t("orderClosed")}
                    </button>
                  </div>
                )}

                <Link
                  href="/batches"
                  className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-full text-xs font-bold text-emerald-800 transition hover:bg-emerald-50 dark:text-lime-200 dark:hover:bg-white/5"
                >
                  {t("viewAll")}
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            </motion.div>
          </aside>
        </div>
      </div>
    </main>
  );
}

function ShoppingBasketIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-5"
    >
      <path d="m5 11 2.5 9h9L19 11" />
      <path d="M3 11h18" />
      <path d="m8 11 2-6" />
      <path d="m16 11-2-6" />
    </svg>
  );
}
