"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, ArrowLeft, Home, RotateCcw } from "lucide-react";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const t = useTranslations("SystemPages");

  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string"
      ? (error as { digest: string }).digest
      : null;

  return (
    <main className="relative flex flex-1 items-center overflow-hidden bg-[#f6f4ec] py-16 dark:bg-[#0b1410] sm:py-24">
      <div
        aria-hidden="true"
        className="kh-glow pointer-events-none absolute -right-24 top-10 size-80 rounded-full text-rose-300/20 dark:text-rose-400/[0.05]"
      />
      <div
        aria-hidden="true"
        className="kh-glow pointer-events-none absolute -left-20 bottom-0 size-96 rounded-full text-lime-300/20 dark:text-lime-300/[0.04]"
      />

      <div className="kh-shell relative">
        <div className="kh-card kh-noise relative mx-auto max-w-2xl overflow-hidden rounded-[2.5rem] px-6 py-14 text-center sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="kh-grid-lines pointer-events-none absolute inset-0 opacity-40"
          />
          <div className="relative">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 shadow-sm dark:bg-amber-300/12 dark:text-amber-200">
              <AlertTriangle aria-hidden="true" className="size-8" strokeWidth={2} />
            </div>

            <p className="kh-eyebrow mt-6 inline-flex items-center gap-2">
              {t("errorEyebrow")}
            </p>
            <h1 className="kh-display mt-4 text-[clamp(2rem,4.5vw,3rem)] font-bold leading-[1.06] text-[#12362b] dark:text-stone-50">
              {t("errorTitle")}
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-stone-500 dark:text-stone-400 sm:text-[15px]">
              {t("errorText")}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => retry()}
                className="cursor-pointer kh-btn-primary min-h-12 w-full px-6 text-sm sm:w-auto"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                {t("errorRetry")}
              </button>
              <Link
                href="/"
                className="kh-btn-secondary min-h-12 w-full px-6 text-sm sm:w-auto"
              >
                <Home aria-hidden="true" className="size-4" />
                {t("errorHome")}
              </Link>
            </div>

            {digest && (
              <p className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-[color:var(--kh-line)] px-3.5 py-1.5 font-mono text-[10.5px] text-stone-400 dark:text-stone-500">
                {t("errorDigest", { digest })}
              </p>
            )}

            <div className="mt-6">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-400 transition hover:text-emerald-800 dark:text-stone-500 dark:hover:text-lime-200"
              >
                <ArrowLeft aria-hidden="true" className="size-3.5" />
                KrishiHaat
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
