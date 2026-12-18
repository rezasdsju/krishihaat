"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { LoaderCircle, RotateCcw, Save } from "lucide-react";
import AuthToast, {
  type AuthToastState,
  type AuthToastTone,
} from "@/components/auth/AuthToast";
import { BANGLADESH_DISTRICTS } from "@/data/districts";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";
import { authClient } from "@/lib/auth-client";

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  image: string;
  role: "user" | "operator" | "admin";
  phone: string;
  district: string;
  address: string;
  farmName: string;
  isVerified: boolean;
}

export default function DashboardProfilePage() {
  const router = useRouter();
  const { refetch } = authClient.useSession();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [farmName, setFarmName] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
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

    const loadProfile = async () => {
      try {
        const token = await fetchApiToken();
        const response = await apiFetch<{ success: boolean; data: UserProfile }>(
          "/api/users/me",
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          },
        );
        if (cancelled) return;
        const data = response.data;
        setProfile(data);
        setName(data.name ?? "");
        setImage(data.image ?? "");
        setPhone(data.phone ?? "");
        setDistrict(data.district ?? "");
        setAddress(data.address ?? "");
        setFarmName(data.farmName ?? "");
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : "Could not load your profile.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || !profile) return;

    const trimmedName = name.trim();
    const trimmedImage = image.trim();
    if (trimmedName.length < 2) {
      showToast("error", "Invalid name", "Name must be at least 2 characters.");
      return;
    }

    if (trimmedImage) {
      try {
        new URL(trimmedImage);
      } catch {
        showToast("error", "Invalid photo URL", "Enter a valid image URL or leave it empty.");
        return;
      }
    }

    setSaving(true);
    try {
      const token = await fetchApiToken();
      const payload: Record<string, string> = {
        name: trimmedName,
        image: trimmedImage,
        phone: phone.trim(),
        district: district.trim(),
        address: address.trim(),
      };

      if (profile.role === "operator") {
        payload.farmName = farmName.trim();
      }

      const response = await apiFetch<{ success: boolean; data: UserProfile }>(
        "/api/users/me",
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify(payload),
        },
      );

      setProfile(response.data);
      await refetch();
      router.refresh();
      showToast("success", "Profile updated", "Your changes are now live.");
    } catch (err) {
      showToast(
        "error",
        "Update failed",
        err instanceof ApiAuthError || err instanceof ApiError
          ? err.message
          : "Could not save your profile changes.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="kh-card h-24 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]" />
        <div className="kh-card h-80 animate-pulse rounded-2xl bg-stone-200/60 dark:bg-white/[0.04]" />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="kh-card mx-auto max-w-xl rounded-2xl p-6 text-center">
        <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
          {error ?? "Profile not found."}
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
    );
  }

  const initials = (name.trim() || profile.email).charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <AuthToast toast={toast} onDismiss={dismissToast} />

      <div>
        <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
          My Profile
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Update your contact details and profile photo. Email and role are fixed.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="kh-card space-y-5 rounded-2xl p-5 sm:p-7">
        <div className="flex items-center gap-4 border-b border-[color:var(--kh-line)] pb-5">
          {image.trim() ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image.trim()}
              alt={name || profile.email}
              referrerPolicy="no-referrer"
              className="size-16 rounded-2xl object-cover"
            />
          ) : (
            <span className="flex size-16 items-center justify-center rounded-2xl bg-[#103c2c] text-xl font-black text-lime-200 dark:bg-lime-300 dark:text-[#0c2b20]">
              {initials}
            </span>
          )}
          <div>
            <p className="text-base font-black text-[#12362b] dark:text-stone-100">
              {profile.name}
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {profile.email}
            </p>
            <span className="mt-1.5 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.08em] text-emerald-800 dark:bg-lime-300/15 dark:text-lime-200">
              {profile.role === "admin"
                ? "Admin"
                : profile.role === "operator"
                  ? "Operator"
                  : "Buyer"}
            </span>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-email"
              className="text-xs font-bold text-stone-600 dark:text-stone-300"
            >
              Email (read-only)
            </label>
            <input
              id="profile-email"
              type="email"
              readOnly
              value={profile.email}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-100/80 px-3 text-xs font-semibold text-stone-500 outline-none dark:bg-white/[0.03] dark:text-stone-400"
            />
          </div>
          <div>
            <label
              htmlFor="profile-role"
              className="text-xs font-bold text-stone-600 dark:text-stone-300"
            >
              Role (read-only)
            </label>
            <input
              id="profile-role"
              type="text"
              readOnly
              value={profile.role}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-100/80 px-3 text-xs font-semibold uppercase text-stone-500 outline-none dark:bg-white/[0.03] dark:text-stone-400"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-name"
              className="text-xs font-bold text-[#12362b] dark:text-stone-200"
            >
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              minLength={2}
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
            />
          </div>
          <div>
            <label
              htmlFor="profile-phone"
              className="text-xs font-bold text-[#12362b] dark:text-stone-200"
            >
              Phone
            </label>
            <input
              id="profile-phone"
              type="tel"
              maxLength={30}
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-image"
            className="text-xs font-bold text-[#12362b] dark:text-stone-200"
          >
            Photo URL (ImgBB or image link)
          </label>
          <input
            id="profile-image"
            type="url"
            maxLength={500}
            value={image}
            onChange={(event) => setImage(event.target.value)}
            placeholder="https://..."
            className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-district"
              className="text-xs font-bold text-[#12362b] dark:text-stone-200"
            >
              District
            </label>
            <select
              id="profile-district"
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

          {profile.role === "operator" && (
            <div>
              <label
                htmlFor="profile-farm"
                className="text-xs font-bold text-[#12362b] dark:text-stone-200"
              >
                Farm / Group Name
              </label>
              <input
                id="profile-farm"
                type="text"
                maxLength={150}
                value={farmName}
                onChange={(event) => setFarmName(event.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
              />
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-address"
            className="text-xs font-bold text-[#12362b] dark:text-stone-200"
          >
            Address
          </label>
          <textarea
            id="profile-address"
            rows={2}
            maxLength={500}
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            className="mt-1.5 w-full resize-none rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 py-2.5 text-xs font-semibold outline-none focus:border-emerald-600/50 dark:bg-white/[0.04]"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="kh-btn-primary text-xs disabled:opacity-60"
        >
          {saving ? (
            <>
              <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
              Saving changes...
            </>
          ) : (
            <>
              <Save aria-hidden="true" className="size-4" />
              Save profile
            </>
          )}
        </button>
      </form>
    </div>
  );
}
