"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  Ban,
  CheckCircle2,
  Eye,
  LoaderCircle,
  Package,
  Pencil,
  PlusCircle,
  RotateCcw,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import AuthToast, {
  type AuthToastState,
  type AuthToastTone,
} from "@/components/auth/AuthToast";
import ConfirmModal from "@/components/dashboard/ConfirmModal";
import StatusBadge from "@/components/dashboard/StatusBadge";
import { BANGLADESH_DISTRICTS } from "@/data/districts";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";

interface OperatorBatch {
  _id: string;
  cropId: string;
  cropName: string;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: "open" | "dispatched" | "delivered" | "cancelled";
}

type ConfirmAction =
  | { type: "delete"; batch: OperatorBatch }
  | { type: "cancel"; batch: OperatorBatch }
  | null;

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

function toDateInputValue(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export default function OperatorMyBatchesPage() {
  const [batches, setBatches] = useState<OperatorBatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [editingBatch, setEditingBatch] = useState<OperatorBatch | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editDistrict, setEditDistrict] = useState("");
  const [editHarvestDate, setEditHarvestDate] = useState("");
  const [editTotalKg, setEditTotalKg] = useState("");
  const [editPricePerKg, setEditPricePerKg] = useState("");
  const [editMinOrderKg, setEditMinOrderKg] = useState("");
  const [editDeliveryCharge, setEditDeliveryCharge] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmAction, setConfirmAction] = useState<ConfirmAction>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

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

    const loadBatches = async () => {
      try {
        const token = await fetchApiToken();
        const data = await apiFetch<{
          success: boolean;
          batches: OperatorBatch[];
        }>("/api/operator/batches", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (cancelled) return;
        setBatches(data.batches ?? []);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof ApiAuthError || err instanceof ApiError
            ? err.message
            : "Could not load your batches.",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    void loadBatches();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const openEditModal = (batch: OperatorBatch) => {
    setEditingBatch(batch);
    setEditTitle(batch.title);
    setEditDescription(batch.description);
    setEditImage(batch.image);
    setEditDistrict(batch.district);
    setEditHarvestDate(toDateInputValue(batch.harvestDate));
    setEditTotalKg(String(batch.totalKg));
    setEditPricePerKg(String(batch.pricePerKg));
    setEditMinOrderKg(String(batch.minOrderKg));
    setEditDeliveryCharge(String(batch.deliveryCharge));
  };

  const handleEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingBatch || savingEdit) return;

    const soldKg = Math.max(0, editingBatch.totalKg - editingBatch.availableKg);
    const total = Number(editTotalKg);
    const price = Number(editPricePerKg);
    const minOrder = Number(editMinOrderKg);
    const delivery = Number(editDeliveryCharge);

    if (!(total > 0) || !(price > 0) || !(minOrder > 0) || !(delivery > 0)) {
      showToast("error", "Invalid numbers", "All numeric values must be positive.");
      return;
    }

    if (total < soldKg) {
      showToast(
        "error",
        "Total kg too low",
        `Total kg cannot be lower than already sold kg (${soldKg} kg).`,
      );
      return;
    }

    if (minOrder > total) {
      showToast("error", "Invalid minimum order", "Minimum order cannot exceed total kg.");
      return;
    }

    const parsedDate = new Date(editHarvestDate);
    if (!editHarvestDate || Number.isNaN(parsedDate.getTime()) || parsedDate.getTime() <= Date.now()) {
      showToast("error", "Invalid harvest date", "Harvest date must be in the future.");
      return;
    }

    setSavingEdit(true);
    try {
      const token = await fetchApiToken();
      const response = await apiFetch<{ success: boolean; data: OperatorBatch }>(
        `/api/batches/${editingBatch._id}`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            title: editTitle.trim(),
            description: editDescription.trim(),
            image: editImage.trim(),
            district: editDistrict,
            harvestDate: editHarvestDate,
            totalKg: total,
            pricePerKg: price,
            minOrderKg: minOrder,
            deliveryCharge: delivery,
          }),
        },
      );

      setBatches((prev) =>
        prev.map((item) => (item._id === editingBatch._id ? response.data : item)),
      );
      setEditingBatch(null);
      showToast("success", "Batch updated", "Your harvest batch changes have been saved.");
    } catch (err) {
      showToast(
        "error",
        "Could not update batch",
        err instanceof ApiAuthError || err instanceof ApiError
          ? err.message
          : "Update failed.",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  const handleStatusChange = async (
    batchId: string,
    status: "dispatched" | "delivered" | "cancelled",
  ) => {
    setActionBusyId(batchId);
    try {
      const token = await fetchApiToken();
      const response = await apiFetch<{ success: boolean; data: OperatorBatch }>(
        `/api/batches/${batchId}/status`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ status }),
        },
      );

      setBatches((prev) =>
        prev.map((item) => (item._id === batchId ? response.data : item)),
      );
      setConfirmAction(null);
      showToast(
        "success",
        "Batch status updated",
        `Batch marked as ${status}.`,
      );
    } catch (err) {
      showToast(
        "error",
        "Status update failed",
        err instanceof ApiAuthError || err instanceof ApiError
          ? err.message
          : "Could not change batch status.",
      );
    } finally {
      setActionBusyId(null);
    }
  };

  const handleDeleteBatch = async (batchId: string) => {
    setActionBusyId(batchId);
    try {
      const token = await fetchApiToken();
      await apiFetch(`/api/batches/${batchId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      setBatches((prev) => prev.filter((item) => item._id !== batchId));
      setConfirmAction(null);
      showToast("success", "Batch deleted", "The harvest batch has been removed.");
    } catch (err) {
      showToast(
        "error",
        "Cannot delete batch",
        err instanceof ApiAuthError || err instanceof ApiError
          ? err.message
          : "Delete failed.",
      );
    } finally {
      setActionBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <AuthToast toast={toast} onDismiss={dismissToast} />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-50 sm:text-3xl">
            My Harvest Batches
          </h1>
          <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
            Manage open batches, update dispatch status, and inspect buyer pre-orders.
          </p>
        </div>
        <Link href="/dashboard/operator/add-batch" className="kh-btn-primary w-fit text-xs">
          <PlusCircle aria-hidden="true" className="size-4" />
          Add Batch
        </Link>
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
            className="cursor-pointer kh-btn-secondary mt-4 text-xs"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            Try again
          </button>
        </div>
      ) : batches.length === 0 ? (
        <div className="kh-card rounded-2xl p-8 text-center">
          <Package aria-hidden="true" className="mx-auto size-10 text-stone-400" />
          <h2 className="mt-3 text-base font-black text-[#12362b] dark:text-stone-100">
            No batches published yet
          </h2>
          <p className="mt-1 text-xs text-stone-500 dark:text-stone-400">
            Verified operators can create their first harvest batch from Add Batch.
          </p>
        </div>
      ) : (
        <div className="kh-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[color:var(--kh-line)] bg-stone-50/80 text-[11px] font-black uppercase tracking-[0.08em] text-stone-500 dark:bg-white/[0.03] dark:text-stone-400">
                <tr>
                  <th className="px-4 py-3.5">Batch</th>
                  <th className="px-4 py-3.5">Crop</th>
                  <th className="px-4 py-3.5">Harvest</th>
                  <th className="px-4 py-3.5">Sold / Total</th>
                  <th className="px-4 py-3.5">Price/Kg</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[color:var(--kh-line)]">
                {batches.map((batch) => {
                  const soldKg = Math.max(0, batch.totalKg - batch.availableKg);
                  const busy = actionBusyId === batch._id;

                  return (
                    <tr
                      key={batch._id}
                      className="hover:bg-stone-50/50 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={batch.image}
                            alt={batch.title}
                            className="size-10 shrink-0 rounded-lg object-cover"
                          />
                          <span className="max-w-44 truncate font-bold text-[#12362b] dark:text-stone-100">
                            {batch.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-600 dark:text-stone-300">
                        {batch.cropName}
                      </td>
                      <td className="px-4 py-3 text-stone-500 dark:text-stone-400">
                        {formatDate(batch.harvestDate)}
                      </td>
                      <td className="px-4 py-3 font-bold">
                        {soldKg} / {batch.totalKg} kg
                      </td>
                      <td className="px-4 py-3 font-bold text-emerald-800 dark:text-lime-300">
                        ৳{batch.pricePerKg}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={batch.status} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Link
                            href={`/dashboard/operator/my-batches/${batch._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[color:var(--kh-line)] px-2.5 py-1.5 font-bold text-[#12362b] hover:bg-emerald-50 dark:text-stone-100 dark:hover:bg-white/10"
                          >
                            <Eye aria-hidden="true" className="size-3.5" />
                            Orders
                          </Link>

                          {batch.status === "open" && (
                            <>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => openEditModal(batch)}
                                className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1 rounded-lg border border-[color:var(--kh-line)] px-2.5 py-1.5 font-bold text-stone-700 hover:bg-stone-100 disabled:opacity-50 dark:text-stone-200 dark:hover:bg-white/10"
                              >
                                <Pencil aria-hidden="true" className="size-3.5" />
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => handleStatusChange(batch._id, "dispatched")}
                                className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 font-bold text-white hover:bg-sky-700 disabled:opacity-50"
                              >
                                <Truck aria-hidden="true" className="size-3.5" />
                                Dispatch
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setConfirmAction({ type: "cancel", batch })}
                                className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1 rounded-lg bg-amber-600 px-2.5 py-1.5 font-bold text-white hover:bg-amber-700 disabled:opacity-50"
                              >
                                <Ban aria-hidden="true" className="size-3.5" />
                                Cancel
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={() => setConfirmAction({ type: "delete", batch })}
                                className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                              >
                                <Trash2 aria-hidden="true" className="size-3.5" />
                                Delete
                              </button>
                            </>
                          )}

                          {batch.status === "dispatched" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => handleStatusChange(batch._id, "delivered")}
                              className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1.5 font-bold text-white hover:bg-teal-700 disabled:opacity-50"
                            >
                              <CheckCircle2 aria-hidden="true" className="size-3.5" />
                              Mark Delivered
                            </button>
                          )}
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

      {editingBatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit harvest batch"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <form
            onSubmit={handleEditSubmit}
            className="kh-card max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-2xl p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="kh-display text-xl font-bold text-[#12362b] dark:text-stone-50">
                Edit Batch
              </h2>
              <button
                type="button"
                onClick={() => setEditingBatch(null)}
                aria-label="Close edit dialog"
                className="cursor-pointer flex size-8 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 dark:hover:bg-white/10"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold">Title</label>
              <input
                type="text"
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
              />
            </div>

            <div>
              <label className="text-xs font-bold">Description</label>
              <textarea
                rows={3}
                required
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 py-2 text-xs font-semibold outline-none dark:bg-white/[0.04]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold">Image URL</label>
                <input
                  type="url"
                  required
                  value={editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
                />
              </div>
              <div>
                <label className="text-xs font-bold">District</label>
                <select
                  value={editDistrict}
                  onChange={(e) => setEditDistrict(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-[#112018]"
                >
                  {BANGLADESH_DISTRICTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-bold">Harvest Date</label>
                <input
                  type="date"
                  required
                  value={editHarvestDate}
                  onChange={(e) => setEditHarvestDate(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
                />
              </div>
              <div>
                <label className="text-xs font-bold">
                  Total Kg (sold: {Math.max(0, editingBatch.totalKg - editingBatch.availableKg)} kg)
                </label>
                <input
                  type="number"
                  min={Math.max(1, editingBatch.totalKg - editingBatch.availableKg)}
                  step="any"
                  required
                  value={editTotalKg}
                  onChange={(e) => setEditTotalKg(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="text-xs font-bold">Price/Kg</label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  required
                  value={editPricePerKg}
                  onChange={(e) => setEditPricePerKg(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
                />
              </div>
              <div>
                <label className="text-xs font-bold">Min Order Kg</label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  required
                  value={editMinOrderKg}
                  onChange={(e) => setEditMinOrderKg(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
                />
              </div>
              <div>
                <label className="text-xs font-bold">Delivery Charge</label>
                <input
                  type="number"
                  min={1}
                  step="any"
                  required
                  value={editDeliveryCharge}
                  onChange={(e) => setEditDeliveryCharge(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-[color:var(--kh-line)] bg-stone-50 px-3 text-xs font-semibold outline-none dark:bg-white/[0.04]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingBatch(null)}
                className="cursor-pointer kh-btn-secondary text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="cursor-pointer disabled:cursor-not-allowed kh-btn-primary text-xs disabled:opacity-60"
              >
                {savingEdit && <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(confirmAction)}
        tone={confirmAction?.type === "delete" ? "danger" : "warning"}
        title={
          confirmAction?.type === "delete"
            ? "Delete this batch?"
            : "Cancel this harvest batch?"
        }
        description={
          confirmAction?.type === "delete"
            ? `Are you sure you want to delete "${confirmAction.batch.title}"? Batches with confirmed orders cannot be deleted.`
            : `Cancelling "${confirmAction?.batch.title ?? ""}" is final. All confirmed paid orders on this batch will become Cancelled with payment status Refund Pending.`
        }
        confirmLabel={
          confirmAction?.type === "delete" ? "Delete Batch" : "Cancel Batch"
        }
        loading={Boolean(confirmAction && actionBusyId === confirmAction.batch._id)}
        onCancel={() => setConfirmAction(null)}
        onConfirm={() => {
          if (!confirmAction) return;
          if (confirmAction.type === "delete") {
            void handleDeleteBatch(confirmAction.batch._id);
          } else {
            void handleStatusChange(confirmAction.batch._id, "cancelled");
          }
        }}
      />
    </div>
  );
}
