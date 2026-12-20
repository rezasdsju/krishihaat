"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  ArrowLeft,
  LoaderCircle,
  Lock,
  PlusCircle,
  RotateCcw,
} from "lucide-react";
import AuthToast, {
  type AuthToastState,
  type AuthToastTone,
} from "@/components/auth/AuthToast";
import { BANGLADESH_DISTRICTS } from "@/data/districts";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface CropOption {
  _id: string;
  name: string;
  category: string;
}

interface OperatorProfile {
  name: string;
  email: string;
  district: string;
  farmName: string;
  isVerified: boolean;
}

export default function AddBatchPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<OperatorProfile | null>(null);
  const [crops, setCrops] = useState<CropOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [cropId, setCropId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [district, setDistrict] = useState("");
  const [harvestDate, setHarvestDate] = useState("");
  const [totalKg, setTotalKg] = useState("");
  const [pricePerKg, setPricePerKg] = useState("");
  const [minOrderKg, setMinOrderKg] = useState("");
  const [deliveryCharge, setDeliveryCharge] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [toast, setToast] = useState<AuthToastState | null>(null);
  const toastId = useRef(1);

  const showToast = useCallback(
    (tone: AuthToastTone, title: string, description?: string) => {
      setToast({ id: toastId.current++, tone, title, description });
    },
    [],
  );

  const dismissToast = useCallback((id: number) => {
    setToast((current) => (current?.id === id ? null : current));
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadInitial = async () => {
      try {
        const token = await fetchApiToken();
        const [profileRes, cropsRes] = await Promise.all([
          apiFetch<{ success: boolean; data: OperatorProfile }>("/api/users/me", {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }),
          apiFetch<{ success: boolean; data: CropOption[] }>("/api/crops", {
            cache: "no-store",
          }),
        ]);

        if (cancelled) return;
        setProfile(profileRes.data);
        setCrops(cropsRes.data ?? []);
        setDistrict((prev) => prev || profileRes.data.district || "");
        setLoadError(null);
      } catch (err) {
        if (cancelled) return;
        setLoadError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : "Could not load batch creation form.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadInitial();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !profile?.isVerified) return;

    if (!cropId || !title.trim() || !description.trim() || !image.trim() || !district) {
      showToast("error", "Missing fields", "Please fill in all required batch details.");
      return;
    }

    const parsedDate = new Date(harvestDate);
    if (!harvestDate || Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
      showToast("error", "Invalid harvest date", "Harvest date must be in the future.");
      return;
    }

    const total = Number(totalKg);
    const price = Number(pricePerKg);
    const minOrder = Number(minOrderKg);
    const delivery = Number(deliveryCharge);

    if (
      !(total > 0) ||
      !(price > 0) ||
      !(minOrder > 0) ||
      !(delivery > 0)
    ) {
      showToast(
        "error",
        "Invalid numbers",
        "Total kg, price, minimum order, and delivery charge must all be positive numbers.",
      );
      return;
    }

    if (minOrder > total) {
      showToast(
        "error",
        "Invalid minimum order",
        "Minimum order kg cannot exceed total kg.",
      );
      return;
    }

    setSubmitting(true);
    try {
      const token = await fetchApiToken();
      await apiFetch("/api/batches", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          cropId,
          title: title.trim(),
          description: description.trim(),
          image: image.trim(),
          district,
          harvestDate,
          totalKg: total,
          pricePerKg: price,
          minOrderKg: minOrder,
          deliveryCharge: delivery,
        }),
      });

      showToast("success", "Batch published", "Your harvest batch is now open for pre-orders.");
      window.setTimeout(() => router.push("/dashboard/operator/my-batches"), 800);
    } catch (err) {
      showToast(
        "error",
        "Could not create batch",
        err instanceof ApiAuthError || err instanceof ApiError
          ? err.message
          : "Please check your inputs and try again.",
      );
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="kh-card h-20 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]" />
        <div className="kh-card h-96 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]" />
      </div>
    );
  }

  if (loadError || !profile) {
    return (
      <div className="kh-card mx-auto max-w-xl rounded-2xl p-6 text-center">
        <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
          {loadError ?? "Could not load your operator profile."}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setLoadError(null);
            setReloadKey((k) => k + 1);
          }}
          className="cursor-pointer kh-btn-secondary mt-4 text-xs"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
          Try again
        </button>
      </div>
    );
  }

  if (!profile.isVerified) {
    return (
      <div className="kh-card mx-auto max-w-xl rounded-2xl p-8 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200">
          <Lock aria-hidden="true" className="size-6" />
        </span>
        <h1 className="kh-display mt-4 text-2xl font-bold text-[#12362b] dark:text-stone-50">
          Verification Required
        </h1>
        <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-300">
          Your account is waiting for admin verification. You can create batches after you are verified.
        </p>
        <Link href="/dashboard/operator" className="kh-btn-primary mt-6 inline-flex text-xs">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to Overview
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <AuthToast toast={toast} onDismiss={dismissToast} />

      <div>
        <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
          Add Harvest Batch
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Publish an upcoming harvest from an active crop so buyers can pre-order directly.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="kh-card space-y-5 rounded-2xl p-5 sm:p-7">
        <div className="grid gap-4 rounded-2xl border border-[color:var(--kh-line)] bg-stone-50/70 p-4 sm:grid-cols-3 dark:bg-white/[0.03]">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.1em] text-stone-400">
              Operator
            </p>
            <p className="mt-1 text-xs font-bold text-[#12362b] dark:text-stone-100">
              {profile.name}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.1em] text-stone-400">
              Email
            </p>
            <p className="mt-1 truncate text-xs font-bold text-[#12362b] dark:text-stone-100">
              {profile.email}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.1em] text-stone-400">
              Farm / Group
            </p>
            <p className="mt-1 truncate text-xs font-bold text-[#12362b] dark:text-stone-100">
              {profile.farmName}
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="batch-crop" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
              Crop (Active crops)
            </label>
            <select
              id="batch-crop"
              value={cropId}
              onChange={(event) => setCropId(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-[#112018]"
            >
              <option value="">Select active crop</option>
              {crops.map((crop) => (
                <option key={crop._id} value={crop._id}>
                  {crop.name} ({crop.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="batch-district" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
              District
            </label>
            <select
              id="batch-district"
              value={district}
              onChange={(event) => setDistrict(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-[#112018]"
            >
              <option value="">Select district</option>
              {BANGLADESH_DISTRICTS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="batch-title" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
            Batch title
          </label>
          <input
            id="batch-title"
            type="text"
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Rajshahi Himsagar Mango, early harvest"
            className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
          />
        </div>

        <div>
          <label htmlFor="batch-description" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
            Description
          </label>
          <textarea
            id="batch-description"
            rows={3}
            maxLength={2000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Describe farm practices, quality grade, and packing..."
            className="mt-1.5 w-full resize-none rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 py-2.5 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="batch-image" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
              Batch Image URL
            </label>
            <input
              id="batch-image"
              type="url"
              value={image}
              onChange={(event) => setImage(event.target.value)}
              placeholder="https://..."
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
            />
          </div>

          <div>
            <label htmlFor="batch-date" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
              Harvest Date (future)
            </label>
            <input
              id="batch-date"
              type="date"
              value={harvestDate}
              onChange={(event) => setHarvestDate(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="batch-total-kg" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
              Total Kg
            </label>
            <input
              id="batch-total-kg"
              type="number"
              min={1}
              step="any"
              value={totalKg}
              onChange={(event) => setTotalKg(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
            />
          </div>

          <div>
            <label htmlFor="batch-price" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
              Price per Kg (BDT)
            </label>
            <input
              id="batch-price"
              type="number"
              min={1}
              step="any"
              value={pricePerKg}
              onChange={(event) => setPricePerKg(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
            />
          </div>

          <div>
            <label htmlFor="batch-min-order" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
              Minimum Order (Kg)
            </label>
            <input
              id="batch-min-order"
              type="number"
              min={1}
              step="any"
              value={minOrderKg}
              onChange={(event) => setMinOrderKg(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
            />
          </div>

          <div>
            <label htmlFor="batch-delivery" className="text-xs font-bold text-[#12362b] dark:text-stone-200">
              Delivery Charge (BDT)
            </label>
            <input
              id="batch-delivery"
              type="number"
              min={1}
              step="any"
              value={deliveryCharge}
              onChange={(event) => setDeliveryCharge(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="cursor-pointer disabled:cursor-not-allowed kh-btn-primary text-xs disabled:opacity-60"
        >
          {submitting ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Publishing batch...
            </>
          ) : (
            <>
              <PlusCircle aria-hidden="true" className="size-4" />
              Publish Harvest Batch
            </>
          )}
        </button>
      </form>
    </div>
  );
}
