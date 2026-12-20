import { LoaderCircle } from "lucide-react";

export default function LoadingStatus({
  title,
  text,
  tone = "light",
  className = "",
}: {
  title: string;
  text?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const light = tone === "light";

  return (
    <div
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-3 rounded-2xl border px-4 py-3 ${
        light
          ? "border-[color:var(--kh-line)] bg-white/85 text-[#12362b] dark:bg-white/[0.04] dark:text-lime-100"
          : "border-white/15 bg-black/25 text-white"
      } ${className}`}
    >
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${
          light
            ? "bg-emerald-50 text-emerald-700 dark:bg-lime-300/10 dark:text-lime-300"
            : "bg-lime-300/15 text-lime-200"
        }`}
      >
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
      </span>
      <span>
        <span className="block text-xs font-black sm:text-sm">{title}</span>
        {text ? (
          <span
            className={`mt-0.5 block text-[11px] font-medium ${
              light
                ? "text-stone-500 dark:text-stone-400"
                : "text-emerald-50/70"
            }`}
          >
            {text}
          </span>
        ) : null}
      </span>
    </div>
  );
}
