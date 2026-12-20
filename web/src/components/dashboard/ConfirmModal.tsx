"use client";

import { useTranslations } from "next-intl";
import { AlertTriangle, LoaderCircle, X } from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "danger" | "warning";
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  tone = "danger",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const t = useTranslations("ConfirmModal");

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
    >
      <div className="kh-card w-full max-w-md rounded-2xl p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <span
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
              tone === "danger"
                ? "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-200"
                : "bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200"
            }`}
          >
            <AlertTriangle aria-hidden="true" className="size-5" />
          </span>
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            aria-label={t("closeAriaLabel")}
            className="cursor-pointer disabled:cursor-not-allowed flex size-8 items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 dark:hover:bg-white/10"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <h2
          id="confirm-modal-title"
          className="kh-display mt-4 text-xl font-bold text-[#12362b] dark:text-stone-50"
        >
          {title}
        </h2>
        <p className="mt-2 text-xs leading-6 text-stone-600 dark:text-stone-300">
          {description}
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="cursor-pointer disabled:cursor-not-allowed kh-btn-secondary text-xs disabled:opacity-60"
          >
            {t("keepAsIs")}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`cursor-pointer disabled:cursor-not-allowed inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-5 text-xs font-black text-white transition disabled:opacity-60 ${
              tone === "danger"
                ? "bg-rose-600 hover:bg-rose-700"
                : "bg-amber-600 hover:bg-amber-700"
            }`}
          >
            {loading && <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
