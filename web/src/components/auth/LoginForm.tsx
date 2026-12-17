"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  LoaderCircle,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import AuthField, { authInputClass } from "@/components/auth/AuthField";
import AuthShell from "@/components/auth/AuthShell";
import AuthToast, {
  type AuthToastState,
  type AuthToastTone,
} from "@/components/auth/AuthToast";
import PasswordInput from "@/components/auth/PasswordInput";
import { authClient } from "@/lib/auth-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type LoginField = "email" | "password";
type LoginErrors = Partial<Record<LoginField, string>>;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 shrink-0">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.68-.06-1.33-.17-1.95H12v3.69h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.33 2.98-7.26Z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.97-.9 6.63-2.42l-3.24-2.5c-.9.6-2.04.96-3.39.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.58A10 10 0 0 0 12 22Z"
      />
      <path
        fill="#FBBC05"
        d="M6.41 13.92a6.03 6.03 0 0 1 0-3.84V7.5H3.07a10 10 0 0 0 0 9l3.34-2.58Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.96c1.47 0 2.79.5 3.83 1.5l2.87-2.86C16.96 2.98 14.7 2 12 2a10 10 0 0 0-8.93 5.5l3.34 2.58C7.2 7.72 9.4 5.96 12 5.96Z"
      />
    </svg>
  );
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reduceMotion = useReducedMotion();
  const t = useTranslations("Auth");

  const rawNext = searchParams.get("next");
  const safeNext =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginErrors>({});
  const [loading, setLoading] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [toast, setToast] = useState<AuthToastState | null>(null);
  const toastId = useRef(1);

  const showToast = useCallback(
    (tone: AuthToastTone, title: string, description?: string) => {
      setToast({ id: toastId.current++, tone, title, description });
    },
    [],
  );

  const dismissToast = useCallback((id: number) => {
    setToast((current) => (current?.id === id ? null : current));
  }, []);

  useEffect(() => {
    if (searchParams.get("error") === "oauth") {
      showToast("error", t("googleLoginError"), t("googleLoginErrorDetail"));
    }
  }, [searchParams, showToast, t]);

  const clearError = (field: LoginField) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const validateEmail = () => {
    const value = email.trim();
    if (!value) return t("emailRequired");
    if (!EMAIL_PATTERN.test(value)) return t("emailInvalid");
    return undefined;
  };

  const validatePassword = () => {
    if (!password) return t("passwordRequired");
    if (password.length < 6) return t("passwordTooShort");
    return undefined;
  };

  const handleEmailBlur = () => {
    const message = validateEmail();
    setErrors((current) => ({ ...current, email: message }));
  };

  const handlePasswordBlur = () => {
    const message = validatePassword();
    setErrors((current) => ({ ...current, password: message }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const nextErrors: LoginErrors = {
      email: validateEmail(),
      password: validatePassword(),
    };
    setErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) return;

    setLoading(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        rememberMe: true,
      });

      if (error) {
        throw new Error(error.message || "Invalid email or password");
      }

      const tokenResponse = await fetch("/api/auth/token", {
        cache: "no-store",
        credentials: "include",
      });
      if (!tokenResponse.ok) {
        throw new Error("Unable to create the API session");
      }

      setLoading(false);
      setSignedIn(true);
      showToast("success", t("loginSuccess"), t("loginSuccessReal"));

      if (safeNext) {
        window.setTimeout(() => router.push(safeNext), 1200);
      } else {
        window.setTimeout(() => router.push("/batches"), 1200);
      }
    } catch (error) {
      setLoading(false);
      showToast(
        "error",
        t("loginError"),
        error instanceof Error ? error.message : t("invalidCredentials"),
      );
    }
  };

  const handleGoogle = async () => {
    if (loading) return;
    setLoading(true);
    await authClient.signIn.social({
      provider: "google",
      callbackURL: safeNext ?? "/batches",
      errorCallbackURL: "/login?error=oauth",
    });
  };

  const handleForgotPassword = () => {
    showToast("info", t("forgotPassword"), t("forgotPasswordPreview"));
  };

  return (
    <>
      <AuthShell
        eyebrow={t("loginEyebrow")}
        title={t("loginTitle")}
        subtitle={t("loginSubtitle")}
        asideLabel={t("loginAsideLabel")}
        asideTitle={t("loginAsideTitle")}
        asideText={t("loginAsideText")}
        bullets={[t("loginBullet1"), t("loginBullet2"), t("loginBullet3")]}
        footer={
          <>
            {t("noAccount")}{" "}
            <Link
              href="/register"
              className="font-black text-emerald-800 underline decoration-emerald-700/30 underline-offset-4 transition hover:text-emerald-600 dark:text-lime-200 dark:decoration-lime-300/30 dark:hover:text-lime-100"
            >
              {t("createAccount")}
            </Link>
          </>
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          {signedIn ? (
            <motion.div
              key="signed-in"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-[1.75rem] border border-emerald-700/15 bg-emerald-50/70 p-5 sm:p-6 dark:border-lime-300/15 dark:bg-lime-300/[0.06]"
            >
              <span className="flex size-13 items-center justify-center rounded-2xl bg-[#103c2c] text-lime-200 shadow-lg dark:bg-lime-300 dark:text-[#0c2b20]">
                <CheckCircle2 aria-hidden="true" className="size-6" />
              </span>
              <h2 className="kh-display mt-4 text-2xl font-bold text-[#12362b] dark:text-stone-50">
                {t("loginSuccess")}
              </h2>
              <p className="mt-2 text-sm leading-7 text-stone-600 dark:text-stone-400">
                {t("loginSuccessPreview")}
              </p>

              {safeNext ? (
                <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-700/15 bg-white/70 px-4 py-2.5 text-xs font-bold text-emerald-800 dark:border-lime-300/15 dark:bg-white/[0.04] dark:text-lime-200">
                  <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                  {t("redirecting")}
                </p>
              ) : (
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <Link href="/batches" className="kh-btn-primary min-h-12 flex-1 text-sm">
                    {t("successExplore")}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                  <Link href="/" className="kh-btn-secondary min-h-12 flex-1 text-sm">
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    {t("backHome")}
                  </Link>
                </div>
              )}

              <p className="mt-5 flex items-start gap-2 border-t border-emerald-700/10 pt-4 text-[11px] font-medium leading-5 text-stone-500 dark:border-lime-300/10 dark:text-stone-400">
                <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                {t("previewDetailNote")}
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="login-form"
              noValidate
              onSubmit={handleSubmit}
              aria-busy={loading}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-4"
            >
              {safeNext && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-700/15 bg-emerald-50/70 p-3.5 text-[11.5px] font-semibold leading-5 text-emerald-900 dark:border-lime-300/15 dark:bg-lime-300/[0.06] dark:text-lime-100">
                  <ShieldCheck
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-emerald-700 dark:text-lime-300"
                  />
                  {t("loginNextNote")}
                </div>
              )}

              <AuthField id="login-email" label={t("emailLabel")} error={errors.email}>
                <div className="relative">
                  <Mail
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                  />
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      clearError("email");
                    }}
                    onBlur={handleEmailBlur}
                    placeholder={t("emailPlaceholder")}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? "login-email-error" : undefined}
                    className={`${authInputClass(Boolean(errors.email))} pl-11`}
                  />
                </div>
              </AuthField>

              <AuthField
                id="login-password"
                label={t("passwordLabel")}
                error={errors.password}
              >
                <PasswordInput
                  id="login-password"
                  value={password}
                  onChange={(value) => {
                    setPassword(value);
                    clearError("password");
                  }}
                  onBlur={handlePasswordBlur}
                  placeholder={t("passwordPlaceholder")}
                  autoComplete="current-password"
                  invalid={Boolean(errors.password)}
                  describedBy={errors.password ? "login-password-error" : undefined}
                />
              </AuthField>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="rounded-full px-2 py-1 text-[11.5px] font-bold text-emerald-800 transition hover:text-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:text-lime-200 dark:hover:text-lime-100 dark:focus-visible:outline-lime-300"
                >
                  {t("forgotPassword")}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="kh-btn-primary kh-shine min-h-13 w-full text-sm disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <LoaderCircle aria-hidden="true" className="size-4.5 animate-spin" />
                    {t("signingIn")}
                  </>
                ) : (
                  <>
                    {t("signIn")}
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </>
                )}
              </button>

              <div className="flex items-center gap-3 py-1 text-[10px] font-black uppercase tracking-[0.13em] text-stone-400 dark:text-stone-500">
                <span className="h-px flex-1 bg-[color:var(--kh-line)]" />
                {t("orContinue")}
                <span className="h-px flex-1 bg-[color:var(--kh-line)]" />
              </div>

              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[color:var(--kh-line)] bg-white px-5 text-sm font-bold text-[#12362b] shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-600/30 hover:bg-emerald-50/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white/[0.04] dark:text-stone-100 dark:hover:border-lime-300/30 dark:hover:bg-white/[0.07] dark:focus-visible:outline-lime-300"
              >
                <GoogleIcon />
                {t("continueGoogle")}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </AuthShell>
      <AuthToast toast={toast} onDismiss={dismissToast} />
    </>
  );
}
