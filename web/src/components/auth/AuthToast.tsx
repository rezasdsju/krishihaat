"use client";

import { useEffect, useCallback } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useTranslations } from "next-intl";

export type AuthToastTone = "success" | "error" | "info";

export interface AuthToastState {
  id: number;
  tone: AuthToastTone;
  title: string;
  description?: string;
}

interface AuthToastProps {
  toast: AuthToastState | null;
  onDismiss: (id: number) => void;
}

const TONE_STYLES: Record<
  AuthToastTone,
  { wrapper: string; icon: string; title: string; description: string; close: string }
> = {
  success: {
    wrapper:
      "border-lime-300/25 bg-[#0c2b20] text-white shadow-[0_28px_60px_-24px_rgba(12,43,32,0.85)]",
    icon: "bg-lime-300 text-[#0c2b20]",
    title: "text-white",
    description: "text-emerald-50/75",
    close: "text-emerald-50/60 hover:bg-white/10 hover:text-white",
  },
  error: {
    wrapper:
      "border-rose-300/70 bg-rose-50 text-rose-950 shadow-[0_28px_60px_-28px_rgba(159,18,57,0.45)] dark:border-rose-400/30 dark:bg-[#2b1417] dark:text-rose-50",
    icon: "bg-rose-600 text-white dark:bg-rose-400 dark:text-rose-950",
    title: "text-rose-950 dark:text-rose-50",
    description: "text-rose-800/80 dark:text-rose-100/75",
    close:
      "text-rose-700/70 hover:bg-rose-100 hover:text-rose-950 dark:text-rose-200/60 dark:hover:bg-white/10 dark:hover:text-white",
  },
  info: {
    wrapper:
      "border-[color:var(--kh-line)] bg-[color:var(--kh-card)] text-[color:var(--kh-ink)] shadow-[0_28px_60px_-28px_rgba(12,43,32,0.45)]",
    icon: "bg-emerald-100 text-emerald-800 dark:bg-lime-300/15 dark:text-lime-300",
    title: "text-[#12362b] dark:text-stone-50",
    description: "text-stone-500 dark:text-stone-400",
    close:
      "text-stone-400 hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-white/10 dark:hover:text-white",
  },
};

export default function AuthToast({ toast, onDismiss }: AuthToastProps) {
  const reduceMotion = useReducedMotion();
  const t = useTranslations("Auth");
  const dismiss = useCallback(
    (id: number) => {
      onDismiss(id);
    },
    [onDismiss],
  );

  useEffect(() => {
    if (!toast) return;
    const duration = toast.tone === "error" ? 6500 : 5200;
    const timeout = window.setTimeout(() => dismiss(toast.id), duration);
    return () => window.clearTimeout(timeout);
  }, [toast, dismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-4 top-24 z-[90] flex justify-center sm:inset-x-auto sm:right-6 sm:top-28 sm:justify-end">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            aria-live={toast.tone === "error" ? "assertive" : "polite"}
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: -18, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border p-4 backdrop-blur-xl ${TONE_STYLES[toast.tone].wrapper}`}
          >
            <span
              className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl ${TONE_STYLES[toast.tone].icon}`}
            >
              {toast.tone === "success" ? (
                <CheckCircle2 aria-hidden="true" className="size-4.5" />
              ) : toast.tone === "error" ? (
                <AlertCircle aria-hidden="true" className="size-4.5" />
              ) : (
                <Info aria-hidden="true" className="size-4.5" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p
                className={`text-[13px] font-black leading-5 ${TONE_STYLES[toast.tone].title}`}
              >
                {toast.title}
              </p>
              {toast.description && (
                <p
                  className={`mt-1 text-[11.5px] font-medium leading-5 ${TONE_STYLES[toast.tone].description}`}
                >
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              aria-label={t("dismiss")}
              onClick={() => onDismiss(toast.id)}
              className={`cursor-pointer flex size-7 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${TONE_STYLES[toast.tone].close}`}
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
