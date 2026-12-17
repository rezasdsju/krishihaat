import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight, Compass, Leaf, Sprout } from "lucide-react";

export default async function NotFound() {
  const t = await getTranslations("SystemPages");

  return (
    <main className="relative flex flex-1 items-center overflow-hidden bg-[#f6f4ec] py-16 dark:bg-[#0b1410] sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-8 size-80 rounded-full bg-lime-300/20 blur-[110px] dark:bg-lime-300/[0.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 bottom-0 size-96 rounded-full bg-emerald-800/10 blur-[120px] dark:bg-emerald-300/[0.04]"
      />

      <div className="kh-shell relative">
        <div className="kh-card kh-noise relative mx-auto max-w-3xl overflow-hidden rounded-[2.5rem] px-6 py-14 text-center sm:px-12 sm:py-20">
          <div
            aria-hidden="true"
            className="kh-grid-lines pointer-events-none absolute inset-0 opacity-50"
          />
          <div className="relative">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-[#103c2c] text-lime-200 shadow-[0_20px_40px_-20px_rgba(12,43,32,0.8)] dark:bg-lime-300 dark:text-[#0c2b20]">
              <Sprout aria-hidden="true" className="size-8" strokeWidth={2} />
            </div>

            <p className="kh-eyebrow mt-6 inline-flex items-center gap-2">
              <Compass aria-hidden="true" className="size-3.5" />
              {t("notFoundEyebrow")}
            </p>
            <p
              aria-hidden="true"
              className="kh-display mt-4 select-none bg-gradient-to-b from-[#103c2c]/18 to-[#103c2c]/[0.03] bg-clip-text text-[clamp(5rem,18vw,9rem)] font-bold leading-none tracking-[-0.06em] text-transparent dark:from-lime-200/25 dark:to-lime-200/[0.03]"
            >
              404
            </p>

            <h1 className="kh-display -mt-2 text-[clamp(2rem,4.5vw,3.25rem)] font-bold leading-[1.06] text-[#12362b] dark:text-stone-50">
              {t("notFoundTitle")}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-stone-500 dark:text-stone-400 sm:text-[15px]">
              {t("notFoundText")}
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/" className="kh-btn-primary min-h-12 w-full px-6 text-sm sm:w-auto">
                <Leaf aria-hidden="true" className="size-4" />
                {t("notFoundHome")}
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href="/batches"
                className="kh-btn-secondary min-h-12 w-full px-6 text-sm sm:w-auto"
              >
                {t("notFoundBatches")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
