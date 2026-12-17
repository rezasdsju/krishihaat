import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Log in",
  description:
    "Sign in to KrishiHaat to track your harvest pre-orders, revisit verified farms and open your role-based dashboard.",
  alternates: { canonical: "/login" },
  openGraph: {
    title: "Log in | KrishiHaat",
    description:
      "Sign in to your KrishiHaat account and keep every harvest pre-order in one place.",
    url: "/login",
  },
};

function LoginFallback() {
  return (
    <main
      aria-busy="true"
      aria-label="Loading login form"
      className="bg-[#f6f4ec] pb-16 pt-8 dark:bg-[#0b1410] sm:pb-20 lg:pb-24"
    >
      <div className="kh-shell grid gap-6 lg:grid-cols-[0.96fr_1.04fr] xl:gap-8">
        <div className="hidden min-h-[40rem] animate-pulse rounded-[2.25rem] bg-[#0c2b20] lg:block" />
        <div className="kh-card self-center rounded-[2.25rem] p-6 sm:p-8 lg:p-10">
          <div className="flex items-center justify-end">
            <div className="h-8 w-28 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
          </div>
          <div className="mt-4 h-4 w-32 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/[0.06]" />
          <div className="mt-4 h-10 w-3/4 animate-pulse rounded-2xl bg-stone-200/70 dark:bg-white/[0.06]" />
          <div className="mt-3 h-4 w-full animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
          <div className="mt-2 h-4 w-2/3 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
          <div className="mt-8 space-y-4">
            <div className="h-13 animate-pulse rounded-2xl bg-stone-200/70 dark:bg-white/[0.06]" />
            <div className="h-13 animate-pulse rounded-2xl bg-stone-200/70 dark:bg-white/[0.06]" />
            <div className="h-13 animate-pulse rounded-full bg-stone-200/80 dark:bg-white/[0.08]" />
            <div className="h-12 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.04]" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<LoginFallback />}>
      <LoginForm />
    </Suspense>
  );
}
