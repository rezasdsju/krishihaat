"use client";

import Link from "next/link";
import { useCallback, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Info,
  LoaderCircle,
  Mail,
  MapPin,
  Phone,
  Sprout,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { useTranslations } from "next-intl";
import AuthField, { authInputClass } from "@/components/auth/AuthField";
import AuthShell from "@/components/auth/AuthShell";
import AuthToast, {
  type AuthToastState,
  type AuthToastTone,
} from "@/components/auth/AuthToast";
import PasswordInput from "@/components/auth/PasswordInput";
import { BANGLADESH_DISTRICTS } from "@/data/districts";
import { authClient } from "@/lib/auth-client";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BD_PHONE_PATTERN = /^(?:\+8801|01)[3-9]\d{8}$/;

type AccountType = "buyer" | "operator";
type RegisterField =
  | "fullName"
  | "email"
  | "password"
  | "phone"
  | "district"
  | "farmName";
type RegisterErrors = Partial<Record<RegisterField, string>>;

const ACCOUNT_TYPES = [
  {
    value: "buyer",
    titleKey: "buyerTitle",
    textKey: "buyerText",
    icon: UserRound,
  },
  {
    value: "operator",
    titleKey: "operatorTitle",
    textKey: "operatorText",
    icon: Sprout,
  },
] as const;

const PASSWORD_RULES = [
  { key: "passwordRuleLength", test: (value: string) => value.length >= 6 },
  { key: "passwordRuleUpper", test: (value: string) => /[A-Z]/.test(value) },
  { key: "passwordRuleLower", test: (value: string) => /[a-z]/.test(value) },
] as const;

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 shrink-0">
      <path fill="#4285F4" d="M21.6 12.23c0-.68-.06-1.33-.17-1.95H12v3.69h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.24c1.9-1.75 2.98-4.33 2.98-7.26Z" />
      <path fill="#34A853" d="M12 22c2.7 0 4.97-.9 6.63-2.42l-3.24-2.5c-.9.6-2.04.96-3.39.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.58A10 10 0 0 0 12 22Z" />
      <path fill="#FBBC05" d="M6.41 13.92a6.03 6.03 0 0 1 0-3.84V7.5H3.07a10 10 0 0 0 0 9l3.34-2.58Z" />
      <path fill="#EA4335" d="M12 5.96c1.47 0 2.79.5 3.83 1.5l2.87-2.86C16.96 2.98 14.7 2 12 2a10 10 0 0 0-8.93 5.5l3.34 2.58C7.2 7.72 9.4 5.96 12 5.96Z" />
    </svg>
  );
}

export default function RegisterForm() {
  const reduceMotion = useReducedMotion();
  const t = useTranslations("Auth");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("buyer");
  const [farmName, setFarmName] = useState("");
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(false);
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

  const clearError = (field: RegisterField) => {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const validateFullName = () => {
    const value = fullName.trim();
    if (!value) return t("nameRequired");
    if (value.length < 2) return t("nameShort");
    return undefined;
  };

  const validateEmail = () => {
    const value = email.trim();
    if (!value) return t("emailRequired");
    if (!EMAIL_PATTERN.test(value)) return t("emailInvalid");
    return undefined;
  };

  const validatePassword = () => {
    if (!password) return t("passwordRequired");
    const unmet = PASSWORD_RULES.filter((rule) => !rule.test(password)).map(
      (rule) => t(rule.key),
    );
    if (unmet.length === 0) return undefined;
    return `${t("passwordRulesTitle")}: ${unmet.join(", ")}`;
  };

  const validatePhone = () => {
    const value = phone.trim().replace(/[\s-]/g, "");
    if (!value) return t("phoneRequired");
    if (!BD_PHONE_PATTERN.test(value)) return t("phoneInvalid");
    return undefined;
  };

  const validateDistrict = () => {
    if (!district) return t("districtRequired");
    return undefined;
  };

  const validateFarmName = () => {
    const value = farmName.trim();
    if (!value) return t("farmRequired");
    if (value.length < 2) return t("farmShort");
    return undefined;
  };

  const handleBlur = (field: RegisterField) => {
    let message: string | undefined;
    if (field === "fullName") message = validateFullName();
    else if (field === "email") message = validateEmail();
    else if (field === "password") message = validatePassword();
    else if (field === "phone") message = validatePhone();
    else if (field === "district") message = validateDistrict();
    else message = validateFarmName();

    setErrors((current) => ({ ...current, [field]: message }));
  };

  const selectAccountType = (type: AccountType) => {
    setAccountType(type);
    if (type === "buyer") {
      setFarmName("");
      setErrors((current) => {
        if (!current.farmName) return current;
        const next = { ...current };
        delete next.farmName;
        return next;
      });
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;

    const nextErrors: RegisterErrors = {
      fullName: validateFullName(),
      email: validateEmail(),
      password: validatePassword(),
      phone: validatePhone(),
      district: validateDistrict(),
      farmName: accountType === "operator" ? validateFarmName() : undefined,
    };
    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      showToast("error", t("registerError"), t("registerFixErrors"));
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          role: accountType,
          phone: phone.trim().replace(/[\s-]/g, ""),
          district,
          address: "",
          farmName: accountType === "operator" ? farmName.trim() : "",
        }),
      });

      const result = (await response.json()) as {
        message?: string;
        error?: { message?: string };
      };
      if (!response.ok) {
        throw new Error(result.message || result.error?.message || "Unable to create account");
      }

      setLoading(false);
      setCreated(true);
      showToast("success", t("registerSuccess"), t("registerSuccessReal"));
    } catch (error) {
      setLoading(false);
      showToast(
        "error",
        t("registerError"),
        error instanceof Error ? error.message : t("registerFixErrors"),
      );
    }
  };

  const handleGoogle = async () => {
    if (loading) return;
    setLoading(true);
    await authClient.signIn.social({
      provider: "google",
      callbackURL: "/batches",
      errorCallbackURL: "/register?error=oauth",
    });
  };

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPassword("");
    setPhone("");
    setDistrict("");
    setAccountType("buyer");
    setFarmName("");
    setErrors({});
    setLoading(false);
    setCreated(false);
  };

  return (
    <>
      <AuthShell
        eyebrow={t("registerEyebrow")}
        title={t("registerTitle")}
        subtitle={t("registerSubtitle")}
        asideLabel={t("registerAsideLabel")}
        asideTitle={t("registerAsideTitle")}
        asideText={t("registerAsideText")}
        bullets={[t("registerBullet1"), t("registerBullet2"), t("registerBullet3")]}
        footer={
          <>
            {t("alreadyAccount")}{" "}
            <Link
              href="/login"
              className="font-black text-emerald-800 underline decoration-emerald-700/30 underline-offset-4 transition hover:text-emerald-600 dark:text-lime-200 dark:decoration-lime-300/30 dark:hover:text-lime-100"
            >
              {t("signIn")}
            </Link>
          </>
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          {created ? (
            <motion.div
              key="account-created"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-[1.75rem] border border-emerald-700/15 bg-emerald-50/70 p-5 sm:p-6 dark:border-lime-300/15 dark:bg-lime-300/[0.06]"
            >
              <span className="flex size-13 items-center justify-center rounded-2xl bg-[#103c2c] text-lime-200 shadow-lg dark:bg-lime-300 dark:text-[#0c2b20]">
                <CheckCircle2 aria-hidden="true" className="size-6" />
              </span>
              <p className="mt-4 text-[10px] font-black uppercase tracking-[0.14em] text-emerald-700 dark:text-lime-300">
                {t("successEyebrow")}
              </p>
              <h2 className="kh-display mt-1.5 text-2xl font-bold text-[#12362b] dark:text-stone-50">
                {t("successTitle", { name: fullName.trim() })}
              </h2>
              <p className="mt-2 text-sm leading-7 text-stone-600 dark:text-stone-400">
                {accountType === "operator"
                  ? t("successOperatorText")
                  : t("successBuyerText")}
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <Link href="/batches" className="kh-btn-primary min-h-12 text-sm">
                  {t("successExplore")}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Link href="/login" className="kh-btn-secondary min-h-12 text-sm">
                    {t("successSignIn")}
                  </Link>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="kh-btn-secondary min-h-12 text-sm"
                  >
                    {t("successCreateAnother")}
                  </button>
                </div>
              </div>

              <p className="mt-5 flex items-start gap-2 border-t border-emerald-700/10 pt-4 text-[11px] font-medium leading-5 text-stone-500 dark:border-lime-300/10 dark:text-stone-400">
                <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                {t("previewDetailNote")}
              </p>
            </motion.div>
          ) : (
            <motion.form
              key="register-form"
              noValidate
              onSubmit={handleSubmit}
              aria-busy={loading}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="space-y-4"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <AuthField
                  id="register-name"
                  label={t("fullNameLabel")}
                  error={errors.fullName}
                  className="sm:col-span-2"
                >
                  <div className="relative">
                    <UserRound
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                    />
                    <input
                      id="register-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(event) => {
                        setFullName(event.target.value);
                        clearError("fullName");
                      }}
                      onBlur={() => handleBlur("fullName")}
                      placeholder={t("fullNamePlaceholder")}
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={
                        errors.fullName ? "register-name-error" : undefined
                      }
                      className={`${authInputClass(Boolean(errors.fullName))} pl-11`}
                    />
                  </div>
                </AuthField>

                <AuthField
                  id="register-email"
                  label={t("emailLabel")}
                  error={errors.email}
                  className="sm:col-span-2"
                >
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                    />
                    <input
                      id="register-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        clearError("email");
                      }}
                      onBlur={() => handleBlur("email")}
                      placeholder={t("emailPlaceholder")}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email ? "register-email-error" : undefined
                      }
                      className={`${authInputClass(Boolean(errors.email))} pl-11`}
                    />
                  </div>
                </AuthField>

                <AuthField
                  id="register-phone"
                  label={t("phoneLabel")}
                  error={errors.phone}
                >
                  <div className="relative">
                    <Phone
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                    />
                    <input
                      id="register-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(event) => {
                        setPhone(event.target.value);
                        clearError("phone");
                      }}
                      onBlur={() => handleBlur("phone")}
                      placeholder={t("phonePlaceholder")}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone ? "register-phone-error" : undefined
                      }
                      className={`${authInputClass(Boolean(errors.phone))} pl-11`}
                    />
                  </div>
                </AuthField>

                <AuthField
                  id="register-district"
                  label={t("districtLabel")}
                  error={errors.district}
                >
                  <div className="relative">
                    <MapPin
                      aria-hidden="true"
                      className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                    />
                    <select
                      id="register-district"
                      name="district"
                      autoComplete="address-level2"
                      value={district}
                      onChange={(event) => {
                        setDistrict(event.target.value);
                        clearError("district");
                      }}
                      onBlur={() => handleBlur("district")}
                      aria-invalid={Boolean(errors.district)}
                      aria-describedby={
                        errors.district ? "register-district-error" : undefined
                      }
                      className={`${authInputClass(Boolean(errors.district))} appearance-none pl-11 pr-10 ${
                        district ? "" : "text-stone-400 dark:text-stone-500"
                      }`}
                    >
                      <option value="" disabled>
                        {t("districtPlaceholder")}
                      </option>
                      {BANGLADESH_DISTRICTS.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                    />
                  </div>
                </AuthField>
              </div>

              <AuthField
                id="register-password"
                label={t("passwordLabel")}
                error={errors.password}
              >
                <PasswordInput
                  id="register-password"
                  value={password}
                  onChange={(value) => {
                    setPassword(value);
                    clearError("password");
                  }}
                  onBlur={() => handleBlur("password")}
                  placeholder={t("passwordPlaceholder")}
                  autoComplete="new-password"
                  invalid={Boolean(errors.password)}
                  describedBy={errors.password ? "register-password-error" : undefined}
                />
                <div className="mt-2.5 rounded-2xl border border-[color:var(--kh-line)] bg-stone-50/60 p-3 dark:bg-white/[0.03]">
                  <p className="text-[10px] font-black uppercase tracking-[0.12em] text-stone-500 dark:text-stone-400">
                    {t("passwordRulesTitle")}
                  </p>
                  <ul className="mt-2 grid gap-1.5 sm:grid-cols-3">
                    {PASSWORD_RULES.map((rule) => {
                      const met = rule.test(password);
                      return (
                        <li
                          key={rule.key}
                          className={`flex items-center gap-1.5 text-[11px] font-semibold leading-4 transition-colors ${
                            met
                              ? "text-emerald-700 dark:text-lime-300"
                              : "text-stone-400 dark:text-stone-500"
                          }`}
                        >
                          <span
                            className={`flex size-4 shrink-0 items-center justify-center rounded-full ${
                              met
                                ? "bg-emerald-600 text-white dark:bg-lime-300 dark:text-[#0c2b20]"
                                : "bg-stone-200 text-stone-500 dark:bg-white/10 dark:text-stone-400"
                            }`}
                          >
                            {met ? (
                              <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
                            ) : (
                              <X aria-hidden="true" className="size-2.5" strokeWidth={3} />
                            )}
                          </span>
                          {t(rule.key)}
                        </li>
                      );
                    })}
                  </ul>
                  {password && PASSWORD_RULES.every((rule) => rule.test(password)) && (
                    <p className="mt-2 flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 dark:text-lime-300">
                      <CheckCircle2 aria-hidden="true" className="size-3.5" />
                      {t("passwordStrong")}
                    </p>
                  )}
                </div>
              </AuthField>

              <div>
                <p className="mb-1.5 text-[11px] font-black uppercase tracking-[0.08em] text-stone-600 dark:text-stone-300">
                  {t("accountTypeLabel")}
                </p>
                <div
                  role="radiogroup"
                  aria-label={t("accountTypeLabel")}
                  className="grid gap-2.5 sm:grid-cols-2"
                >
                  {ACCOUNT_TYPES.map(({ value, titleKey, textKey, icon: Icon }) => {
                    const selected = accountType === value;
                    return (
                      <label
                        key={value}
                        className={`relative flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-emerald-700 dark:has-[:focus-visible]:outline-lime-300 ${
                          selected
                            ? "border-emerald-700/45 bg-emerald-50/80 shadow-[0_16px_32px_-26px_rgba(12,43,32,0.7)] dark:border-lime-300/40 dark:bg-lime-300/[0.08]"
                            : "border-[color:var(--kh-line)] bg-stone-50/50 hover:border-emerald-600/25 dark:bg-white/[0.03] dark:hover:border-lime-300/25"
                        }`}
                      >
                        <input
                          type="radio"
                          name="accountType"
                          value={value}
                          checked={selected}
                          onChange={() => selectAccountType(value)}
                          className="sr-only"
                        />
                        <span
                          className={`mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                            selected
                              ? "bg-[#103c2c] text-lime-200 dark:bg-lime-300 dark:text-[#0c2b20]"
                              : "bg-white text-emerald-700 shadow-sm dark:bg-white/[0.06] dark:text-lime-300"
                          }`}
                        >
                          <Icon aria-hidden="true" className="size-4.5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-[12.5px] font-black text-[#12362b] dark:text-stone-50">
                            {t(titleKey)}
                          </span>
                          <span className="mt-0.5 block text-[11px] font-medium leading-4 text-stone-500 dark:text-stone-400">
                            {t(textKey)}
                          </span>
                        </span>
                        <span
                          className={`absolute right-3 top-3 flex size-4.5 items-center justify-center rounded-full border transition-colors ${
                            selected
                              ? "border-emerald-700 bg-emerald-700 text-white dark:border-lime-300 dark:bg-lime-300 dark:text-[#0c2b20]"
                              : "border-stone-300 dark:border-white/20"
                          }`}
                        >
                          {selected && (
                            <Check aria-hidden="true" className="size-2.5" strokeWidth={3} />
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
                <p className="mt-2 flex items-start gap-1.5 text-[11px] font-medium leading-4 text-stone-400 dark:text-stone-500">
                  <Info aria-hidden="true" className="mt-px size-3.5 shrink-0" />
                  {t("operatorNote")}
                </p>
              </div>

              <AnimatePresence initial={false}>
                {accountType === "operator" && (
                  <motion.div
                    key="farm-name"
                    initial={reduceMotion ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <AuthField
                      id="register-farm"
                      label={t("farmNameLabel")}
                      error={errors.farmName}
                      hint={t("farmNameHint")}
                    >
                      <div className="relative">
                        <Sprout
                          aria-hidden="true"
                          className="pointer-events-none absolute left-4 top-1/2 size-4.5 -translate-y-1/2 text-stone-400 dark:text-stone-500"
                        />
                        <input
                          id="register-farm"
                          name="farmName"
                          type="text"
                          autoComplete="organization"
                          value={farmName}
                          onChange={(event) => {
                            setFarmName(event.target.value);
                            clearError("farmName");
                          }}
                          onBlur={() => handleBlur("farmName")}
                          placeholder={t("farmNamePlaceholder")}
                          aria-invalid={Boolean(errors.farmName)}
                          aria-describedby={
                            errors.farmName
                              ? "register-farm-error"
                              : "register-farm-hint"
                          }
                          className={`${authInputClass(Boolean(errors.farmName))} pl-11`}
                        />
                      </div>
                    </AuthField>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={loading}
                className="kh-btn-primary kh-shine min-h-13 w-full text-sm disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <LoaderCircle aria-hidden="true" className="size-4.5 animate-spin" />
                    {t("creatingAccount")}
                  </>
                ) : (
                  <>
                    <Users aria-hidden="true" className="size-4" />
                    {t("createAccountButton")}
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
