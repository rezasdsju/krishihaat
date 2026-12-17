"use client";

import { AlertCircle } from "lucide-react";
import type { ReactNode } from "react";

export function authInputClass(hasError: boolean) {
  return `h-13 w-full rounded-2xl border bg-stone-50/70 px-4 text-sm font-medium text-[color:var(--kh-ink)] outline-none transition placeholder:text-stone-400 focus:ring-4 dark:bg-white/[0.04] dark:placeholder:text-stone-500 ${
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10 dark:border-rose-400/60"
      : "border-[color:var(--kh-line)] focus:border-emerald-600/50 focus:bg-white focus:ring-emerald-600/10 dark:focus:border-lime-300/40 dark:focus:bg-white/[0.06] dark:focus:ring-lime-300/10"
  }`;
}

interface AuthFieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

export default function AuthField({
  id,
  label,
  error,
  hint,
  className = "",
  children,
}: AuthFieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[11px] font-black uppercase tracking-[0.08em] text-stone-600 dark:text-stone-300"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1.5 flex items-start gap-1.5 text-[11px] font-semibold leading-4 text-rose-600 dark:text-rose-400"
        >
          <AlertCircle aria-hidden="true" className="mt-px size-3.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className="mt-1.5 text-[11px] font-medium leading-4 text-stone-400 dark:text-stone-500"
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
