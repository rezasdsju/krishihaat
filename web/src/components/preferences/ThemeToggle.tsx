"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

const subscribeToHydration = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const t = useTranslations("Preferences");
  const mounted = useSyncExternalStore(
    subscribeToHydration,
    getClientSnapshot,
    getServerSnapshot,
  );
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      aria-label={isDark ? t("lightTheme") : t("darkTheme")}
      title={isDark ? t("lightTheme") : t("darkTheme")}
      aria-pressed={isDark}
      disabled={!mounted}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="group relative flex size-10 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-[color:var(--kh-line)] bg-white/80 text-stone-600 transition-all hover:-translate-y-0.5 hover:border-emerald-700/30 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed dark:bg-white/[0.05] dark:text-lime-200 dark:hover:border-lime-300/40"
    >
      <Sun
        aria-hidden="true"
        className={`absolute size-[17px] transition-all duration-300 ${
          isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"
        }`}
      />
      <Moon
        aria-hidden="true"
        className={`absolute size-[17px] transition-all duration-300 ${
          isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"
        }`}
      />
    </button>
  );
}
