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
      color: "bg-lime-100 text-emerald-800",
    },
    {
      icon: ShoppingBag,
      title: t("step2Title"),
      text: t("step2Text"),
      color: "bg-amber-100 text-amber-800",
    },
    {
      icon: PackageCheck,
      title: t("step3Title"),
      text: t("step3Text"),
      color: "bg-sky-100 text-sky-800",
    },
    {
      icon: Truck,
      title: t("step4Title"),
      text: t("step4Text"),
      color: "bg-rose-100 text-rose-800",
    },
  ];

  return (
    <section className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          className="mx-auto mb-10 max-w-2xl text-center"
        >
          <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-emerald-700">
            {t("simpleProcess")}
          </p>
          <h2 className="text-3xl font-black tracking-tight text-[#12362b] sm:text-4xl">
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
                className="relative overflow-hidden rounded-[26px] border border-stone-200/80 bg-[#fbfcf8] p-6 shadow-[0_18px_45px_-38px_rgba(23,56,46,0.5)]"
                style={{ transformStyle: "preserve-3d" }}
              >
                <span
                  aria-hidden="true"
                  className="absolute right-4 top-2 text-7xl font-black text-emerald-950/4"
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
                <h3 className="mt-5 text-lg font-black text-[#17382e]">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-500">{step.text}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
