"use client";

import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { setLocale } from "@/app/actions/preferences";

export default function LanguageToggle() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("Preferences");
  const [isPending, startTransition] = useTransition();

  const changeLocale = (nextLocale: "en" | "bn") => {
    if (nextLocale === locale || isPending) return;
    startTransition(async () => {
      await setLocale(nextLocale);
      router.refresh();
    });
  };

  return (
    <div
      className="flex shrink-0 items-center rounded-full border border-[color:var(--kh-line)] bg-white/80 p-1 dark:bg-white/[0.05]"
      role="group"
      aria-label={t("changeLanguage")}
      aria-busy={isPending}
    >
      <Languages
        aria-hidden="true"
        className="ml-2 hidden size-3.5 text-stone-500 sm:block dark:text-stone-300"
      />
      {(["en", "bn"] as const).map((item) => (
        <button
          key={item}
          type="button"
          aria-label={item === "en" ? t("english") : t("bangla")}
          aria-pressed={locale === item}
          disabled={isPending}
          onClick={() => changeLocale(item)}
          className={`min-h-8 cursor-pointer rounded-full px-2.5 text-[11px] font-black transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 ${
            locale === item
              ? "bg-[#103c2c] text-white shadow-sm dark:bg-lime-300 dark:text-[#0c2b20]"
              : "text-stone-600 hover:text-[#103c2c] dark:text-stone-300 dark:hover:text-lime-200"
          }`}
        >
          {item === "en" ? "EN" : "বাং"}
        </button>
      ))}
    </div>
  );
}
