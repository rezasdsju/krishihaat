import { getTranslations } from "next-intl/server";
import { Sprout } from "lucide-react";

export default async function Loading() {
  const t = await getTranslations("SystemPages");

  return (
    <main
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#f6f4ec] py-24 dark:bg-[#0b1410]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 size-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-300/15 blur-[110px] dark:bg-lime-300/[0.04]"
      />
      <div className="kh-shell relative flex flex-col items-center text-center">
        <div className="relative flex size-20 items-center justify-center">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border-2 border-emerald-900/10 border-t-emerald-700 motion-safe:animate-spin dark:border-white/10 dark:border-t-lime-300"
          />
          <span className="flex size-13 items-center justify-center rounded-2xl bg-[#103c2c] text-lime-200 shadow-[0_20px_40px_-20px_rgba(12,43,32,0.8)] dark:bg-lime-300 dark:text-[#0c2b20]">
            <Sprout aria-hidden="true" className="size-6" />
          </span>
        </div>

        <h1 className="kh-display mt-7 text-[clamp(1.75rem,3.5vw,2.5rem)] font-bold leading-tight text-[#12362b] dark:text-stone-50">
          {t("loadingTitle")}
        </h1>
        <p className="mt-2 max-w-md text-sm leading-7 text-stone-500 dark:text-stone-400">
          {t("loadingText")}
        </p>

        <div aria-hidden="true" className="mt-8 flex w-full max-w-sm flex-col gap-2.5">
          <span className="h-2.5 w-full animate-pulse rounded-full bg-stone-200/80 dark:bg-white/[0.07]" />
          <span className="mx-auto h-2.5 w-3/4 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.05]" />
          <span className="mx-auto h-2.5 w-1/2 animate-pulse rounded-full bg-stone-200/50 dark:bg-white/[0.04]" />
        </div>
      </div>
    </main>
  );
}
