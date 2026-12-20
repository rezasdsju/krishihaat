"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowDownUp,
  ChevronLeft,
  ChevronRight,
  MapPin,
  PackageOpen,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import BatchCard from "@/components/batches/BatchCard";
import { BANGLADESH_DISTRICTS } from "@/data/districts";
import { fetchBatches } from "@/lib/batches";
import type { Batch } from "@/types/batch";

const PAGE_SIZE = 9;

const CATEGORIES = [
  { value: "Fruit", en: "Fruit", bn: "ফল" },
  { value: "Vegetable", en: "Vegetable", bn: "সবজি" },
  { value: "Rice & Grain", en: "Rice & Grain", bn: "চাল ও শস্য" },
  { value: "Fish", en: "Fish", bn: "মাছ" },
  { value: "Honey & Dairy", en: "Honey & Dairy", bn: "মধু ও দুগ্ধজাত পণ্য" },
  { value: "Spice", en: "Spice", bn: "মসলা" },
] as const;

const SORT_OPTIONS = [
  { value: "", key: "sortDefault" },
  { value: "price-asc", key: "sortPriceAsc" },
  { value: "price-desc", key: "sortPriceDesc" },
  { value: "harvest-asc", key: "sortHarvestAsc" },
] as const;

function SearchField({
  initialValue,
  onClear,
}: {
  initialValue: string;
  onClear: () => void;
}) {
  const t = useTranslations("BatchesPage");
  const [value, setValue] = useState(initialValue);

  return (
    <label className="relative flex-1">
      <span className="sr-only">{t("searchLabel")}</span>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-stone-400 dark:text-stone-500"
      />
      <input
        name="search"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t("searchPlaceholder")}
        className="h-13 w-full rounded-2xl border border-[color:var(--kh-line)] bg-stone-50/70 pl-11 pr-10 text-sm font-medium text-[color:var(--kh-ink)] outline-none transition placeholder:text-stone-400 focus:border-emerald-600/50 focus:bg-white focus:ring-4 focus:ring-emerald-600/10 dark:bg-white/[0.04] dark:placeholder:text-stone-500 dark:focus:border-lime-300/40 dark:focus:bg-white/[0.06] dark:focus:ring-lime-300/10"
      />
      {value && (
        <button
          type="button"
          aria-label={t("clearSearch")}
          onClick={() => {
            setValue("");
            onClear();
          }}
          className="cursor-pointer absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 transition hover:bg-stone-200 hover:text-stone-700 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      )}
    </label>
  );
}

export default function BatchesExplorer() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale() === "bn" ? "bn" : "en";
  const reduceMotion = useReducedMotion();
  const t = useTranslations("BatchesPage");

  const currentSearch = searchParams.get("search") ?? "";
  const currentCategory = searchParams.get("category") ?? "";
  const currentDistrict = searchParams.get("district") ?? "";
  const currentSort = searchParams.get("sort") ?? "";
  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const requestedPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const [batches, setBatches] = useState<Batch[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [activePage, setActivePage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [openBatchCount, setOpenBatchCount] = useState<number | null>(null);

  const pushParams = useCallback(
    (
      updates: Record<string, string | null>,
      options?: { keepPage?: boolean },
    ) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      if (!options?.keepPage) next.delete("page");
      const query = next.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const query = String(formData.get("search") ?? "").trim();
    pushParams({ search: query || null });
  };

  const resetFilters = () => {
    router.push(pathname, { scroll: false });
  };

  useEffect(() => {
    const controller = new AbortController();

    async function loadBatches() {
      setIsLoading(true);
      setLoadError(null);

      try {
        const result = await fetchBatches(
          {
            search: currentSearch || undefined,
            category: currentCategory || undefined,
            district: currentDistrict || undefined,
            sort: currentSort || undefined,
            page: requestedPage,
            limit: PAGE_SIZE,
          },
          controller.signal,
        );

        if (controller.signal.aborted) return;

        const maxPage = Math.max(1, result.totalPages);

        if (result.total > 0 && requestedPage > maxPage) {
          pushParams({ page: String(maxPage) }, { keepPage: true });
          return;
        }

        setBatches(result.batches);
        setTotal(result.total);
        setTotalPages(maxPage);
        setActivePage(Math.min(Math.max(1, result.page), maxPage));
      } catch (error) {
        if (controller.signal.aborted) return;
        setBatches([]);
        setTotal(0);
        setTotalPages(1);
        setActivePage(1);
        setLoadError(
          error instanceof Error ? error.message : "Unable to load batches",
        );
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    void loadBatches();

    return () => controller.abort();
  }, [
    currentSearch,
    currentCategory,
    currentDistrict,
    currentSort,
    requestedPage,
    reloadKey,
    pushParams,
  ]);

  useEffect(() => {
    const controller = new AbortController();

    fetchBatches({ page: 1, limit: 1 }, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setOpenBatchCount(result.total);
      })
      .catch(() => {
        if (!controller.signal.aborted) setOpenBatchCount(null);
      });

    return () => controller.abort();
  }, []);

  const hasActiveFilters = Boolean(
    currentSearch || currentCategory || currentDistrict || currentSort,
  );

  return (
    <>
      <section className="kh-field-bg kh-noise relative isolate overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-60" />
        <div
          aria-hidden="true"
          className="kh-glow pointer-events-none absolute -right-20 -top-24 size-[28rem] rounded-full text-lime-300/15"
        />
        <div className="kh-shell relative py-12 sm:py-16 lg:py-20">
          <div className="grid items-end gap-8 lg:grid-cols-[1fr_auto]">
            <div className="max-w-3xl">
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[10.5px] font-black uppercase tracking-[0.16em] text-lime-200"
              >
                <Sparkles aria-hidden="true" className="size-3.5" />
                {t("eyebrow")}
              </motion.p>
              <motion.h1
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="kh-display mt-4 max-w-2xl text-[clamp(2.35rem,5.5vw,4.2rem)] font-bold leading-[1.02]"
              >
                {t("title")}
              </motion.h1>
              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.18 }}
                className="mt-5 max-w-2xl text-sm leading-7 text-emerald-50/75 sm:text-[15px]"
              >
                {t("subtitle")}
              </motion.p>
            </div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.92, rotateY: -8 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden w-64 rounded-[1.5rem] border border-white/15 bg-white/[0.07] p-4 backdrop-blur-xl lg:block"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-[0.14em] text-lime-200">
                  Market snapshot
                </span>
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-lime-300 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-lime-300" />
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl bg-black/20 p-3">
                  <strong className="kh-display block text-3xl font-bold text-lime-300">
                    {openBatchCount ?? "—"}
                  </strong>
                  <span className="mt-1 block text-[10px] font-semibold text-emerald-50/60">
                    Open batches
                  </span>
                </div>
                <div className="rounded-2xl bg-black/20 p-3">
                  <strong className="kh-display block text-3xl font-bold text-lime-300">
                    {BANGLADESH_DISTRICTS.length}
                  </strong>
                  <span className="mt-1 block text-[10px] font-semibold text-emerald-50/60">
                    Districts
                  </span>
                </div>
              </div>
              <p className="mt-3 inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-emerald-50/65">
                <MapPin aria-hidden="true" className="size-3.5 text-lime-300" />
                Sourced across Bangladesh
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="relative bg-[#f6f4ec] pb-16 dark:bg-[#0b1410] sm:pb-20 lg:pb-24">
        <div className="kh-shell">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            className="kh-card relative z-10 -mt-7 rounded-[1.75rem] p-4 sm:p-5"
          >
            <form onSubmit={handleSearchSubmit} role="search" className="flex flex-col gap-3 lg:flex-row">
              <SearchField
                key={currentSearch}
                initialValue={currentSearch}
                onClear={() => {
                  if (currentSearch) pushParams({ search: null });
                }}
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:flex">
                <label className="relative">
                  <span className="sr-only">{t("districtLabel")}</span>
                  <MapPin
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-emerald-700 dark:text-lime-300"
                  />
                  <select
                    value={currentDistrict}
                    onChange={(event) =>
                      pushParams({ district: event.target.value || null })
                    }
                    aria-label={t("districtLabel")}
                    className="h-13 w-full appearance-none rounded-2xl border border-[color:var(--kh-line)] bg-stone-50/70 pl-10 pr-9 text-[13px] font-bold text-[color:var(--kh-ink)] outline-none transition focus:border-emerald-600/50 focus:ring-4 focus:ring-emerald-600/10 sm:min-w-44 dark:bg-[#14231a] dark:focus:border-lime-300/40 dark:focus:ring-lime-300/10"
                  >
                    <option value="">{t("allDistricts")}</option>
                    {BANGLADESH_DISTRICTS.map((district) => (
                      <option key={district} value={district}>
                        {district}
                      </option>
                    ))}
                  </select>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-stone-400"
                  >
                    ▼
                  </span>
                </label>

                <label className="relative">
                  <span className="sr-only">{t("sortLabel")}</span>
                  <ArrowDownUp
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-emerald-700 dark:text-lime-300"
                  />
                  <select
                    value={currentSort}
                    onChange={(event) => pushParams({ sort: event.target.value || null })}
                    aria-label={t("sortLabel")}
                    className="h-13 w-full appearance-none rounded-2xl border border-[color:var(--kh-line)] bg-stone-50/70 pl-10 pr-9 text-[13px] font-bold text-[color:var(--kh-ink)] outline-none transition focus:border-emerald-600/50 focus:ring-4 focus:ring-emerald-600/10 sm:min-w-56 dark:bg-[#14231a] dark:focus:border-lime-300/40 dark:focus:ring-lime-300/10"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.key} value={option.value}>
                        {t(option.key)}
                      </option>
                    ))}
                  </select>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] text-stone-400"
                  >
                    ▼
                  </span>
                </label>

                <button type="submit" className="cursor-pointer kh-btn-primary h-13 px-6">
                  <Search aria-hidden="true" className="size-4" />
                  {t("searchButton")}
                </button>
              </div>
            </form>

            <div className="mt-4 flex flex-col gap-3 border-t border-[color:var(--kh-line)] pt-4 xl:flex-row xl:items-center xl:justify-between">
              <div
                className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 xl:pb-0"
                role="group"
                aria-label={t("categoriesLabel")}
              >
                <button
                  type="button"
                  aria-pressed={!currentCategory}
                  onClick={() => pushParams({ category: null })}
                  className={`cursor-pointer shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                    !currentCategory
                      ? "bg-[#103c2c] text-white shadow-sm dark:bg-lime-300 dark:text-[#0c2b20]"
                      : "border border-[color:var(--kh-line)] bg-white/60 text-stone-600 hover:border-emerald-600/30 hover:text-emerald-800 dark:bg-white/[0.03] dark:text-stone-300 dark:hover:text-lime-200"
                  }`}
                >
                  {t("allCategories")}
                </button>
                {CATEGORIES.map((category) => {
                  const active = currentCategory === category.value;
                  return (
                    <button
                      key={category.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        pushParams({ category: active ? null : category.value })
                      }
                      className={`cursor-pointer shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                        active
                          ? "bg-[#103c2c] text-white shadow-sm dark:bg-lime-300 dark:text-[#0c2b20]"
                          : "border border-[color:var(--kh-line)] bg-white/60 text-stone-600 hover:border-emerald-600/30 hover:text-emerald-800 dark:bg-white/[0.03] dark:text-stone-300 dark:hover:text-lime-200"
                      }`}
                    >
                      {category[locale]}
                    </button>
                  );
                })}
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="cursor-pointer inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-3 py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50 dark:text-lime-200 dark:hover:bg-white/5 xl:self-auto"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  {t("clear")}
                </button>
              )}
            </div>
          </motion.div>

          {!loadError && (
            <div className="mb-6 mt-8 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-bold text-[color:var(--kh-ink)]">
                {isLoading ? t("loading") : t("results", { count: total })}
              </p>
              {!isLoading && (
                <p className="text-xs font-semibold text-stone-500 dark:text-stone-400">
                  {t("pageOf", { page: activePage, totalPages })}
                </p>
              )}
            </div>
          )}

          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              aria-label={t("loading")}
              className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
            >
              <span className="sr-only">{t("loading")}</span>
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="kh-card overflow-hidden rounded-[1.75rem]"
                >
                  <div className="aspect-[16/10] animate-pulse bg-stone-200/70 dark:bg-white/[0.06]" />
                  <div className="space-y-3 p-5">
                    <div className="h-5 w-3/4 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
                    <div className="h-3 w-1/2 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
                    <div className="h-1.5 w-full animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
                    <div className="flex items-center justify-between pt-3">
                      <div className="h-7 w-20 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
                      <div className="h-10 w-28 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : loadError ? (
            <motion.div
              role="alert"
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="kh-card mt-8 flex flex-col items-center rounded-[2rem] px-6 py-16 text-center"
            >
              <div className="relative mb-5 flex size-24 items-center justify-center rounded-[1.75rem] bg-rose-50 text-rose-700 dark:bg-rose-400/10 dark:text-rose-300">
                <PackageOpen aria-hidden="true" className="size-10" />
                <span className="absolute -right-2 -top-2 flex size-8 items-center justify-center rounded-full bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300">
                  <X aria-hidden="true" className="size-4" />
                </span>
              </div>
              <h2 className="kh-display text-2xl font-bold text-[color:var(--kh-ink)]">
                {t("errorTitle")}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-stone-500 dark:text-stone-400">
                {t("errorText")}
              </p>
              {loadError && (
                <p className="mt-2 max-w-md text-xs leading-5 text-stone-400 dark:text-stone-500">
                  {loadError}
                </p>
              )}
              <button
                type="button"
                onClick={() => setReloadKey((key) => key + 1)}
                className="cursor-pointer kh-btn-primary mt-6"
              >
                <RotateCcw aria-hidden="true" className="size-4" />
                {t("retry")}
              </button>
            </motion.div>
          ) : batches.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {batches.map((batch, index) => (
                <BatchCard key={batch.id} batch={batch} index={index} />
              ))}
            </div>
          ) : (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              className="kh-card flex flex-col items-center rounded-[2rem] px-6 py-16 text-center"
            >
              <div className="relative mb-5 flex size-24 items-center justify-center rounded-[1.75rem] bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
                <PackageOpen aria-hidden="true" className="size-10" />
                <span className="absolute -right-2 -top-2 flex size-8 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-300/15 dark:text-amber-200">
                  <Search aria-hidden="true" className="size-4" />
                </span>
              </div>
              <h2 className="kh-display text-2xl font-bold text-[color:var(--kh-ink)]">
                {t("emptyTitle")}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-stone-500 dark:text-stone-400">
                {t("emptyText")}
              </p>
              <button type="button" onClick={resetFilters} className="cursor-pointer kh-btn-primary mt-6">
                <RotateCcw aria-hidden="true" className="size-4" />
                {t("reset")}
              </button>
            </motion.div>
          )}

          {totalPages > 1 && !loadError && (
            <nav
              aria-label="Harvest pagination"
              className="mt-10 flex items-center justify-center gap-2"
            >
              <button
                type="button"
                disabled={isLoading || activePage === 1}
                onClick={() =>
                  pushParams({ page: String(activePage - 1) }, { keepPage: true })
                }
                className="cursor-pointer inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[color:var(--kh-line)] bg-white/70 px-4 text-xs font-bold text-[color:var(--kh-ink)] transition hover:border-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white/[0.04]"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
                <span className="hidden sm:inline">{t("previous")}</span>
              </button>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalPages }).map((_, index) => {
                  const page = index + 1;
                  const active = page === activePage;
                  return (
                    <button
                      key={page}
                      type="button"
                      disabled={isLoading}
                      aria-current={active ? "page" : undefined}
                      onClick={() =>
                        pushParams(
                          { page: page === 1 ? null : String(page) },
                          { keepPage: true },
                        )
                      }
                      className={`cursor-pointer flex size-10 items-center justify-center rounded-full text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        active
                          ? "bg-[#103c2c] text-white shadow-md dark:bg-lime-300 dark:text-[#0c2b20]"
                          : "border border-[color:var(--kh-line)] bg-white/70 text-stone-600 hover:border-emerald-600/30 hover:text-emerald-800 dark:bg-white/[0.04] dark:text-stone-300 dark:hover:text-lime-200"
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={isLoading || activePage === totalPages}
                onClick={() =>
                  pushParams({ page: String(activePage + 1) }, { keepPage: true })
                }
                className="cursor-pointer inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[color:var(--kh-line)] bg-white/70 px-4 text-xs font-bold text-[color:var(--kh-ink)] transition hover:border-emerald-600/30 disabled:cursor-not-allowed disabled:opacity-40 dark:bg-white/[0.04]"
              >
                <span className="hidden sm:inline">{t("next")}</span>
                <ChevronRight aria-hidden="true" className="size-4" />
              </button>
            </nav>
          )}
        </div>
      </section>
    </>
  );
}
