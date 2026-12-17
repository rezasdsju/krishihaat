"use client";

import { motion, useReducedMotion } from "motion/react";
import { CreditCard, PackageCheck, Search, ShoppingBag, Truck } from "lucide-react";
import { useTranslations } from "next-intl";

export default function HowKrishiHaatWorksSection() {
  const reduceMotion = useReducedMotion();
  const t = useTranslations("HomepageSections");

  const steps = [
    {
      icon: Search,
      title: t("step1Title"),
      tag: t("step1Tag"),
      text: t("step1Text"),
      accent: "from-lime-200 to-emerald-100 text-emerald-800 dark:from-lime-300/20 dark:to-emerald-400/10 dark:text-lime-200",
      dot: "bg-emerald-600",
    },
    {
      icon: ShoppingBag,
      title: t("step2Title"),
      tag: t("step2Tag"),
      text: t("step2Text"),
      accent: "from-amber-100 to-orange-100 text-amber-800 dark:from-amber-300/20 dark:to-orange-400/10 dark:text-amber-200",
      dot: "bg-amber-500",
    },
    {
      icon: CreditCard,
      title: t("step3Title"),
      tag: t("step3Tag"),
      text: t("step3Text"),
      accent: "from-sky-100 to-cyan-100 text-sky-800 dark:from-sky-300/20 dark:to-cyan-400/10 dark:text-sky-200",
      dot: "bg-sky-500",
    },
    {
      icon: Truck,
      title: t("step4Title"),
      tag: t("step4Tag"),
      text: t("step4Text"),
      accent: "from-rose-100 to-pink-100 text-rose-800 dark:from-rose-300/20 dark:to-pink-400/10 dark:text-rose-200",
      dot: "bg-rose-500",
    },
  ];

  return (
    <section className="relative overflow-hidden border-y border-[color:var(--kh-line)] bg-white py-16 dark:bg-[#0f1b14] sm:py-20 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-emerald-900/15 to-transparent dark:via-lime-300/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-lime-200/30 blur-[110px] dark:bg-lime-300/[0.04]"
      />

      <div className="kh-shell relative">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-12 max-w-2xl text-center sm:mb-16"
        >
          <p className="kh-eyebrow justify-center">{t("simpleProcess")}</p>
          <h2 className="kh-display mt-4 text-[clamp(2.1rem,4.5vw,3.4rem)] font-bold text-[#12362b] dark:text-stone-50">
            {t("howTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-stone-600 sm:text-[15px] dark:text-stone-400">
            {t("howSubtitle")}
          </p>
        </motion.div>

        <div className="relative">
          <motion.div
            aria-hidden="true"
            initial={reduceMotion ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-[12.5%] right-[12.5%] top-[4.4rem] hidden h-px origin-left bg-linear-to-r from-emerald-300 via-amber-300 to-rose-300 lg:block dark:from-lime-300/40 dark:via-amber-300/40 dark:to-rose-300/40"
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {steps.map((step, index) => {
              const Icon = step.icon;

              return (
                <motion.article
                  key={step.title}
                  initial={reduceMotion ? false : { opacity: 0, y: 34, rotateX: -10 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  whileHover={
                    reduceMotion
                      ? undefined
                      : { y: -8, rotateY: index % 2 ? -3.5 : 3.5, transition: { duration: 0.25 } }
                  }
                  style={{ transformStyle: "preserve-3d", perspective: 900 }}
                  className="group kh-card kh-lift kh-preserve-3d relative rounded-[1.75rem] p-6"
                >
                  <div className="flex items-center justify-between">
                    <motion.span
                      animate={
                        reduceMotion
                          ? undefined
                          : { y: [0, -4, 0], rotateZ: [-1.5, 1.5, -1.5] }
                      }
                      transition={{
                        duration: 3.8,
                        delay: index * 0.3,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className={`relative flex size-13 items-center justify-center rounded-2xl bg-linear-to-br shadow-inner ${step.accent}`}
                      style={{ transform: "translateZ(28px)" }}
                    >
                      <Icon aria-hidden="true" className="size-5.5" />
                    </motion.span>
                    <span className="kh-display text-4xl font-bold text-emerald-950/10 dark:text-white/[0.08]">
                      0{index + 1}
                    </span>
                  </div>

                  <div
                    className="mt-6 flex items-center gap-2"
                    style={{ transform: "translateZ(18px)" }}
                  >
                    <span className={`size-1.5 rounded-full ${step.dot}`} />
                    <span className="text-[10px] font-black uppercase tracking-[0.15em] text-stone-400 dark:text-stone-500">
                      {step.tag}
                    </span>
                  </div>
                  <h3
                    className="mt-2 text-[17px] font-black tracking-tight text-[#12362b] dark:text-stone-100"
                    style={{ transform: "translateZ(18px)" }}
                  >
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-[13px] leading-6 text-stone-500 dark:text-stone-400">
                    {step.text}
                  </p>

                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-6 right-6 h-px scale-x-0 bg-linear-to-r from-transparent via-emerald-500/40 to-transparent transition-transform duration-500 group-hover:scale-x-100 dark:via-lime-300/40"
                  />
                </motion.article>
              );
            })}
          </div>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.35, duration: 0.6 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center text-[11px] font-bold uppercase tracking-[0.13em] text-stone-400 dark:text-stone-500"
        >
          <span className="inline-flex items-center gap-2">
            <PackageCheck aria-hidden="true" className="size-4 text-emerald-700 dark:text-lime-300" />
            SSLCommerz secured checkout
          </span>
          <span className="hidden size-1 rounded-full bg-stone-300 sm:block dark:bg-stone-600" />
          <span>Transparent batch pricing</span>
          <span className="hidden size-1 rounded-full bg-stone-300 sm:block dark:bg-stone-600" />
          <span>Direct farmer payouts</span>
        </motion.div>
      </div>
    </section>
  );
}
