"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { useTranslations } from "next-intl";
import {
  LoaderCircle,
  Pencil,
  PlusCircle,
  Power,
  RotateCcw,
  Sprout,
  Trash2,
  X,
} from "lucide-react";
import AuthToast, {
  type AuthToastState,
  type AuthToastTone,
} from "@/components/auth/AuthToast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

const CROP_CATEGORIES = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
] as const;

interface AdminCrop {
  _id: string;
  name: string;
  category: (typeof CROP_CATEGORIES)[number];
  image?: string;
  season?: string;
  description?: string;
  isActive: boolean;
}

export default function AdminCropsPage() {
  const t = useTranslations("AdminCrops");
  const [crops, setCrops] = useState<AdminCrop[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [formOpen, setFormOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState<AdminCrop | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] =
    useState<(typeof CROP_CATEGORIES)[number]>("Fruit");
  const [image, setImage] = useState("");
  const [season, setSeason] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const [deletingCrop, setDeletingCrop] = useState<AdminCrop | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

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

    const loadCrops = async () => {
      try {
        const token = await fetchApiToken();
        const response = await apiFetch<{
          success: boolean;
          data: AdminCrop[];
        }>("/api/crops/all", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        setCrops(response.data ?? []);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : t("loadError"),
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadCrops();
    return () => {
      cancelled = true;
    };
  }, [reloadKey, t]);

  const openAddModal = () => {
    setEditingCrop(null);
    setName("");
    setCategory("Fruit");
    setImage("");
    setSeason("");
    setDescription("");
    setFormOpen(true);
  };

  const openEditModal = (crop: AdminCrop) => {
    setEditingCrop(crop);
    setName(crop.name);
    setCategory(crop.category);
    setImage(crop.image ?? "");
    setSeason(crop.season ?? "");
    setDescription(crop.description ?? "");
    setFormOpen(true);
  };

  const handleSave = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving) return;

    if (!name.trim()) {
      showToast("error", t("cropNameRequired"), t("cropNameRequiredDesc"));
      return;
    }

    setSaving(true);
    try {
      const token = await fetchApiToken();
      const payload = {
        name: name.trim(),
        category,
        image: image.trim(),
        season: season.trim(),
        description: description.trim(),
      };

      if (editingCrop) {
        const response = await apiFetch<{ success: boolean; data: AdminCrop }>(
          `/api/crops/${editingCrop._id}`,
          {
            method: "PATCH",
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify(payload),
          },
        );
        setCrops((prev) =>
          prev.map((item) =>
            item._id === editingCrop._id ? response.data : item,
          ),
        );
        showToast(
          "success",
          t("cropUpdated"),
          t("cropUpdatedDesc", { name: response.data.name }),
        );
      } else {
        const response = await apiFetch<{ success: boolean; data: AdminCrop }>(
          "/api/crops",
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: JSON.stringify(payload),
          },
        );
        setCrops((prev) =>
          [...prev, response.data].sort((a, b) => a.name.localeCompare(b.name)),
        );
        showToast(
          "success",
          t("cropAdded"),
          t("cropAddedDesc", { name: response.data.name }),
        );
      }

      setFormOpen(false);
    } catch (err) {
      showToast(
        "error",
        editingCrop ? t("updateFailed") : t("createFailed"),
        err instanceof ApiAuthError || err instanceof ApiError
          ? err.message
          : t("saveError"),
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (crop: AdminCrop) => {
    setBusyId(crop._id);
    try {
      const token = await fetchApiToken();
      const response = await apiFetch<{ success: boolean; data: AdminCrop }>(
        `/api/crops/${crop._id}/status`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ isActive: !crop.isActive }),
        },
      );
      setCrops((prev) =>
        prev.map((item) => (item._id === crop._id ? response.data : item)),
      );
      showToast(
        "success",
        response.data.isActive ? t("cropActivated") : t("cropDeactivated"),
        t("statusUpdatedDesc", { name: response.data.name }),
      );
    } catch (err) {
      showToast(
        "error",
        t("statusUpdateFailed"),
        err instanceof ApiAuthError || err instanceof ApiError
          ? err.message
          : t("statusUpdateError"),
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (crop: AdminCrop) => {
    setBusyId(crop._id);
    try {
      const token = await fetchApiToken();
      await apiFetch(`/api/crops/${crop._id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setCrops((prev) => prev.filter((item) => item._id !== crop._id));
      setDeletingCrop(null);
      showToast(
        "success",
        t("cropDeleted"),
        t("cropDeletedDesc", { name: crop.name }),
      );
    } catch (err) {
      setDeletingCrop(null);
      showToast(
        "error",
        t("deleteFailed"),
        err instanceof ApiAuthError || err instanceof ApiError
          ? err.message
          : t("deleteError"),
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AuthToast toast={toast} onDismiss={dismissToast} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
            {t("title")}
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            {t("subtitle")}
          </p>
        </div>
        <button type="button" onClick={openAddModal} className="cursor-pointer kh-btn-primary w-fit text-xs">
          <PlusCircle aria-hidden="true" className="size-4" />
          {t("addCrop")}
        </button>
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
            className="cursor-pointer kh-btn-secondary mt-4 text-xs"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            {t("tryAgain")}
          </button>
        </div>
      ) : crops.length === 0 ? (
        <div className="kh-card rounded-2xl p-8 text-center">
          <Sprout aria-hidden="true" className="mx-auto size-10 text-stone-400" />
          <h2 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
            {t("emptyTitle")}
          </h2>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            {t("emptyText")}
          </p>
        </div>
      ) : (
        <div className="kh-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[color:var(--kh-line)] bg-stone-50/80 text-[11px] font-black uppercase tracking-[0.08em] text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
                <tr>
                  <th className="px-4 py-3.5">{t("colCrop")}</th>
                  <th className="px-4 py-3.5">{t("colCategory")}</th>
                  <th className="px-4 py-3.5">{t("colSeason")}</th>
                  <th className="px-4 py-3.5">{t("colStatus")}</th>
                  <th className="px-4 py-3.5">{t("colActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--kh-line)]">
                {crops.map((crop) => {
                  const busy = busyId === crop._id;
                  return (
                    <tr key={crop._id} className="hover:bg-stone-50/50 dark:hover:bg-white/[0.02]">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {crop.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={crop.image}
                              alt={crop.name}
                              className="size-10 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
                              <Sprout aria-hidden="true" className="size-4" />
                            </span>
                          )}
                          <span className="font-bold text-[#12362b] dark:text-stone-100">
                            {crop.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                        {crop.category}
                      </td>
                      <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                        {crop.season || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            crop.isActive
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-200"
                              : "bg-stone-200 text-stone-700 dark:bg-white/10 dark:text-stone-300"
                          }`}
                        >
                          {crop.isActive ? t("active") : t("inactive")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => openEditModal(crop)}
                            className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1 rounded-lg border border-[color:var(--kh-line)] px-2.5 py-1.5 font-bold hover:bg-stone-100 disabled:opacity-50 dark:hover:bg-white/10"
                          >
                            <Pencil aria-hidden="true" className="size-3.5" />
                            {t("edit")}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleToggleStatus(crop)}
                            className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1 rounded-lg border border-[color:var(--kh-line)] px-2.5 py-1.5 font-bold hover:bg-emerald-50 disabled:opacity-50 dark:hover:bg-white/10"
                          >
                            <Power aria-hidden="true" className="size-3.5" />
                            {crop.isActive ? t("deactivate") : t("activate")}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => setDeletingCrop(crop)}
                            className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                          >
                            <Trash2 aria-hidden="true" className="size-3.5" />
                            {t("delete")}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {formOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingCrop ? t("editCropAria") : t("addCropAria")}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSave}
            className="kh-card w-full max-w-lg space-y-4 rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="kh-display text-xl font-bold text-[#12362b] dark:text-stone-50">
                {editingCrop ? t("editCropTitle") : t("addCropTitle")}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label={t("closeDialogAria")}
                className="cursor-pointer flex size-8 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 dark:hover:bg-white/10"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold">{t("cropNameLabel")}</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("cropNamePlaceholder")}
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
                />
              </div>
              <div>
                <label className="text-xs font-bold">{t("categoryLabel")}</label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as (typeof CROP_CATEGORIES)[number])
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-[#112018]"
                >
                  {CROP_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold">{t("seasonLabel")}</label>
                <input
                  type="text"
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                  placeholder={t("seasonPlaceholder")}
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
                />
              </div>
              <div>
                <label className="text-xs font-bold">{t("imageUrlLabel")}</label>
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="https://..."
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold">{t("descriptionLabel")}</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("descriptionPlaceholder")}
                className="mt-1 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 py-2 text-xs font-semibold outline-none dark:bg-white/[0.04]"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="cursor-pointer kh-btn-secondary text-xs"
              >
                {t("cancel")}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="cursor-pointer disabled:cursor-not-allowed kh-btn-primary text-xs disabled:opacity-60"
              >
                {saving && <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />}
                {editingCrop ? t("saveCrop") : t("createCrop")}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deletingCrop)}
        tone="danger"
        title={t("deleteTitle")}
        description={t("deleteDescription", { name: deletingCrop?.name ?? "" })}
        confirmLabel={t("deleteConfirm")}
        loading={Boolean(deletingCrop && busyId === deletingCrop._id)}
        onCancel={() => setDeletingCrop(null)}
        onConfirm={() => {
          if (deletingCrop) void handleDelete(deletingCrop);
        }}
      />
    </div>
  );
}
