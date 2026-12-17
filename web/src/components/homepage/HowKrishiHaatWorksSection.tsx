"use client";

import { motion, useReducedMotion } from "motion/react";
import { PackageCheck, Search, ShoppingBag, Truck } from "lucide-react";
import { useTranslations } from "next-intl";

export default function HowKrishiHaatWorksSection() {
  const reduceMotion = useReducedMotion();
  const t = useTranslations("HomepageSections");

  const steps = [
    {
      icon: Search,
      title: t("step1Title"),
      text: t("step1Text"),
      color: "bg-lime-100 text-emerald-800 dark:bg-lime-300/15 dark:text-lime-300",
    },
    {
      icon: ShoppingBag,
      title: t("step2Title"),
      text: t("step2Text"),
      color: "bg-amber-100 text-amber-800 dark:bg-amber-300/15 dark:text-amber-200",
    },
    {
      icon: PackageCheck,
      title: t("step3Title"),
      text: t("step3Text"),
      color: "bg-sky-100 text-sky-800 dark:bg-sky-300/15 dark:text-sky-200",
    },
    {
      icon: Truck,
      title: t("step4Title"),
      text: t("step4Text"),
      color: "bg-rose-100 text-rose-800 dark:bg-rose-300/15 dark:text-rose-200",
    },
  ];

  return (
    <section className="bg-white px-4 py-16 dark:bg-[#141c17] sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          className="mx-auto mb-10 max-w-2xl text-center"
        >
          <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-emerald-700 dark:text-lime-300">
            {t("simpleProcess")}
          </p>
          <h2 className="text-3xl font-black tracking-tight text-[#12362b] dark:text-stone-50 sm:text-4xl">
            {t("howTitle")}
          </h2>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon;

            return (
              <motion.article
                key={step.title}
                initial={reduceMotion ? false : { opacity: 0, y: 30, rotateX: -12 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.55, delay: index * 0.08 }}
                whileHover={reduceMotion ? undefined : { y: -6, rotateY: index % 2 ? -4 : 4 }}
                className="relative overflow-hidden rounded-[26px] border border-stone-200/80 bg-[#fbfcf8] p-6 shadow-[0_18px_45px_-38px_rgba(23,56,46,0.5)] dark:border-white/10 dark:bg-[#1b251f] dark:shadow-[0_18px_45px_-38px_rgba(0,0,0,0.9)]"
                style={{ transformStyle: "preserve-3d" }}
              >
                <span
                  aria-hidden="true"
                  className="absolute right-4 top-2 text-7xl font-black text-emerald-950/4 dark:text-white/5"
                >
                  {index + 1}
                </span>
                <motion.span
                  animate={reduceMotion ? undefined : { y: [0, -5, 0], rotateZ: [-2, 2, -2] }}
                  transition={{ duration: 3.5, delay: index * 0.25, repeat: Infinity }}
                  className={`relative flex size-12 items-center justify-center rounded-2xl ${step.color}`}
                  style={{ transform: "translateZ(24px)" }}
                >
                  <Icon aria-hidden="true" className="size-5" />
                </motion.span>
                <h3 className="mt-5 text-lg font-black text-[#17382e] dark:text-stone-100">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-500 dark:text-stone-400">{step.text}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
