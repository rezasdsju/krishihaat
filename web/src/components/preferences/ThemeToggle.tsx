"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("Preferences");

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={isDark ? t("lightTheme") : t("darkTheme")}
      title={isDark ? t("lightTheme") : t("darkTheme")}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-stone-200/80 bg-white text-stone-600 transition-colors hover:border-emerald-700/30 hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:border-white/10 dark:bg-white/5 dark:text-stone-200 dark:hover:bg-white/10 dark:hover:text-lime-200"
    >
      {isDark ? (
        <Sun aria-hidden="true" className="size-[17px]" />
      ) : (
        <Moon aria-hidden="true" className="size-[17px]" />
      )}
    </button>
  );
}
