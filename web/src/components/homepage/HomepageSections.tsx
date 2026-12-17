"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  MapPin,
  PackageCheck,
  Search,
  ShoppingBag,
  Sprout,
  Truck,
  Users,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { Batch } from "@/types/batch";

const BATCHES: readonly Batch[] = [
  {
    id: 101,
    title: { en: "Morning Harvest Spinach", bn: "সকালের তাজা পালং শাক" },
    crop: { en: "Spinach", bn: "পালং শাক" },
    district: { en: "Rangpur", bn: "রংপুর" },
    date: { en: "24 Dec 2026", bn: "২৪ ডিসেম্বর ২০২৬" },
    farm: { en: "Meghna Green Farm", bn: "মেঘনা গ্রিন ফার্ম" },
    price: 45,
    stock: 120,
    image:
      "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 102,
    title: { en: "Naturally Ripened Tomatoes", bn: "প্রাকৃতিকভাবে পাকা টমেটো" },
    crop: { en: "Tomato", bn: "টমেটো" },
    district: { en: "Bogura", bn: "বগুড়া" },
    date: { en: "28 Dec 2026", bn: "২৮ ডিসেম্বর ২০২৬" },
    farm: { en: "Red Soil Agro", bn: "রেড সোয়েল অ্যাগ্রো" },
    price: 60,
    stock: 340,
    image:
      "https://images.unsplash.com/photo-1561136594-7f68413baa99?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 103,
    title: { en: "Sweet Winter Carrots", bn: "মিষ্টি শীতের গাজর" },
    crop: { en: "Carrot", bn: "গাজর" },
    district: { en: "Jashore", bn: "যশোর" },
    date: { en: "30 Dec 2026", bn: "৩০ ডিসেম্বর ২০২৬" },
    farm: { en: "Shapla Organic", bn: "শাপলা অর্গানিক" },
    price: 55,
    stock: 210,
    image:
      "https://images.unsplash.com/photo-1447175008436-054170c2e979?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 104,
    title: { en: "Fresh Purple Brinjal", bn: "তাজা বেগুন" },
    crop: { en: "Brinjal", bn: "বেগুন" },
    district: { en: "Cumilla", bn: "কুমিল্লা" },
    date: { en: "02 Jan 2027", bn: "২ জানুয়ারি ২০২৭" },
    farm: { en: "Nodi Valley Farm", bn: "নদী ভ্যালি ফার্ম" },
    price: 50,
    stock: 180,
    image:
      "https://images.unsplash.com/photo-1615484477778-ca3b77940c25?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 105,
    title: { en: "Village Potatoes", bn: "গ্রামীণ আলু" },
    crop: { en: "Potato", bn: "আলু" },
    district: { en: "Munshiganj", bn: "মুন্সিগঞ্জ" },
    date: { en: "05 Jan 2027", bn: "৫ জানুয়ারি ২০২৭" },
    farm: { en: "Bondhon Agro", bn: "বন্ধন অ্যাগ্রো" },
    price: 35,
    stock: 500,
    image:
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: 106,
    title: { en: "Crisp Green Cucumbers", bn: "কাঁচা তাজা শসা" },
    crop: { en: "Cucumber", bn: "শসা" },
    district: { en: "Tangail", bn: "টাঙ্গাইল" },
    date: { en: "08 Jan 2027", bn: "৮ জানুয়ারি ২০২৭" },
    farm: { en: "Green Horizon", bn: "গ্রিন হরাইজন" },
    price: 42,
    stock: 260,
    image:
      "https://images.unsplash.com/photo-1604977042946-1eecc30f269e?auto=format&fit=crop&w=900&q=85",
  },
];

export default function HomepageSections() {
  const locale = useLocale();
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
    <>
      <section className="bg-[#f7f8f2] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65 }}
            className="mb-8 flex flex-col gap-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-emerald-700">
                {t("freshDrops")}
              </p>
              <h2 className="max-w-xl text-3xl font-black tracking-tight text-[#12362b] sm:text-4xl lg:text-[44px]">
                {t("latestTitle")}
              </h2>
            </div>
            <Link
              href="/batches"
              className="group inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full border border-emerald-900/15 bg-white px-5 text-sm font-bold text-emerald-900 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-700/40 sm:self-auto"
            >
              {t("viewAll")}
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BATCHES.map((batch, index) => (
              <motion.article
                key={batch.id}
                initial={reduceMotion ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: index * 0.06 }}
                whileHover={reduceMotion ? undefined : { y: -8, rotateX: 1.5, rotateY: -1.5 }}
                style={{ transformStyle: "preserve-3d" }}
                className="group overflow-hidden rounded-[28px] border border-emerald-950/8 bg-white shadow-[0_18px_45px_-32px_rgba(21,78,51,0.55)]"
              >
                <div className="relative aspect-16/10 overflow-hidden bg-stone-100">
                  <Image
                    src={batch.image}
                    alt={batch.title[locale as "en" | "bn"]}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-black text-emerald-800 shadow-sm backdrop-blur">
                    {batch.crop[locale as "en" | "bn"]}
                  </span>
                </div>

                <div className="p-5" style={{ transform: "translateZ(18px)" }}>
                  <h3 className="line-clamp-1 text-xl font-black text-[#17382e]">
                    {batch.title[locale as "en" | "bn"]}
                  </h3>
                  <div className="mt-3 grid grid-cols-2 gap-3 text-xs font-semibold text-stone-500">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin aria-hidden="true" className="size-4 text-emerald-700" />
                      {batch.district[locale as "en" | "bn"]}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays aria-hidden="true" className="size-4 text-emerald-700" />
                      {batch.date[locale as "en" | "bn"]}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Sprout aria-hidden="true" className="size-4 text-emerald-700" />
                      {batch.farm[locale as "en" | "bn"]}
                    </span>
                    <span className="font-black text-emerald-800">
                      {batch.stock} {t("kgAvailable")}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                    <p className="text-xl font-black text-emerald-800">
                      ৳{batch.price}
                      <span className="ml-1 text-xs font-bold text-stone-400">{t("perKg")}</span>
                    </p>
                    <Link
                      href={`/batches/${batch.id}`}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-emerald-900 px-4 text-xs font-bold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
                    >
                      {t("viewDetails")}
                      <ArrowRight aria-hidden="true" className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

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
                  <span className="absolute right-4 top-2 text-7xl font-black text-emerald-950/4">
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

      <section className="px-4 pb-16 sm:px-6 sm:pb-20 lg:px-8 lg:pb-24">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="relative mx-auto grid max-w-7xl overflow-hidden rounded-[32px] bg-[#12362b] lg:grid-cols-[1.08fr_0.92fr]"
        >
          <div
            aria-hidden="true"
            className="absolute -left-20 -top-20 size-72 rounded-full bg-lime-300/10 blur-2xl"
          />
          <div className="relative z-10 p-7 text-white sm:p-10 lg:p-14">
            <span className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-2 text-xs font-bold text-lime-200">
              <Users aria-hidden="true" className="size-4" />
              {t("communityLabel")}
            </span>
            <h2 className="mt-6 max-w-xl text-3xl font-black tracking-tight sm:text-4xl">
              {t("communityTitle")}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-emerald-50/75 sm:text-base">
              {t("communityText")}
            </p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {[
                ["250+", t("farms")],
                ["1.2K", t("buyers")],
                ["18+", t("districts")],
              ].map(([value, label]) => (
                <div key={label} className="rounded-2xl border border-white/10 bg-white/6 p-3 sm:p-4">
                  <strong className="block text-xl text-lime-300 sm:text-2xl">{value}</strong>
                  <span className="mt-1 block text-[10px] font-bold text-emerald-50/70 sm:text-xs">
                    {label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="relative min-h-72 overflow-hidden lg:min-h-107.5">
            <Image
              src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=85"
              alt={t("communityImageAlt")}
              fill
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-r from-[#12362b]/45 to-transparent lg:bg-linear-to-t" />
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-5 right-5 flex items-center gap-3 rounded-2xl bg-white/95 p-3 text-[#17382e] shadow-xl backdrop-blur"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-lime-100 text-emerald-800">
                <CheckCircle2 aria-hidden="true" className="size-5" />
              </span>
              <span className="pr-2">
                <strong className="block text-xs sm:text-sm">{t("fairTrade")}</strong>
                <span className="text-[10px] text-stone-500">{t("farmFirst")}</span>
              </span>
            </motion.div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
