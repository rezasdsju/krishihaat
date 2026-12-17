"use client";

import { Languages } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { setLocale } from "@/app/actions/preferences";

export default function LanguageToggle() {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("Preferences");

  const changeLocale = async (nextLocale: "en" | "bn") => {
    await setLocale(nextLocale);
    router.refresh();
  };

  return (
    <div
      className="flex items-center rounded-full border border-stone-200/80 bg-white p-1 dark:border-white/10 dark:bg-white/5"
      role="group"
      aria-label={t("changeLanguage")}
    >
      <Languages aria-hidden="true" className="ml-2 hidden size-3.5 text-stone-500 dark:text-stone-300 sm:block" />
      {(["en", "bn"] as const).map((item) => (
        <button
          key={item}
          type="button"
          aria-label={item === "en" ? t("english") : t("bangla")}
          aria-pressed={locale === item}
          onClick={() => void changeLocale(item)}
          className={`min-h-8 rounded-full px-2.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${
            locale === item
              ? "bg-emerald-800 text-white shadow-sm"
              : "text-stone-600 hover:text-emerald-800 dark:text-stone-300 dark:hover:text-lime-200"
          }`}
        >
          {item === "en" ? "EN" : "বাং"}
        </button>
      ))}
    </div>
  );
}
