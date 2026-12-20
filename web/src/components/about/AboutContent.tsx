"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarCheck,
  Check,
  Handshake,
  Leaf,
  MapPin,
  ScanSearch,
  ShieldCheck,
  Sparkles,
  Sprout,
  Users,
} from "lucide-react";

import { useTranslations } from "next-intl";
import { authClient } from "@/lib/auth-client";
import { getRoleSecondaryCta } from "@/lib/roles";

const stats = [
  { value: "250+", label: "Partner farms" },
  { value: "1.2K", label: "Happy buyers" },
  { value: "18+", label: "Districts covered" },
  { value: "0", label: "Middlemen" },
];

const values = [
  {
    icon: Handshake,
    title: "Fair by design",
    text: "Farmers set a fair price per kg and receive payment before the harvest leaves the field. No hidden cuts, no layers of intermediaries.",
    accent: "bg-lime-100 text-emerald-800 dark:bg-lime-300/12 dark:text-lime-200",
  },
  {
    icon: ScanSearch,
    title: "Traceable to the source",
    text: "Every batch carries the farm name, operator, district and harvest date, so buyers know exactly what they are reserving and where it grew.",
    accent: "bg-amber-100 text-amber-800 dark:bg-amber-300/12 dark:text-amber-200",
  },
  {
    icon: Sparkles,
    title: "Freshness as a promise",
    text: "Produce is harvested to order rather than sitting in cold storage. Pre-ordering tells the farm exactly how much to pick and pack.",
    accent: "bg-sky-100 text-sky-800 dark:bg-sky-300/12 dark:text-sky-200",
  },
];

const trustPoints = [
  {
    icon: BadgeCheck,
    title: "Verified operators",
    text: "Every farmer group or agro-entrepreneur is reviewed by the KrishiHaat admin team before posting a single harvest batch.",
  },
  {
    icon: CalendarCheck,
    title: "Honest harvest dates",
    text: "Harvest dates are shown upfront. Orders close as the harvest approaches, so nothing is promised after the field is ready.",
  },
  {
    icon: ShieldCheck,
    title: "Protected pre-orders",
    text: "Orders are confirmed only after SSLCommerz validates the payment. Stock is allocated atomically to prevent overselling.",
  },
  {
    icon: Leaf,
    title: "Active crop directory",
    text: "A carefully managed master crop list keeps categories, seasons and batch listings consistent across the marketplace.",
  },
];

const journey = [
  {
    step: "01",
    title: "The farm lists a harvest",
    text: "A verified operator posts a batch with crop, district, harvest date, available kg and price per kg.",
  },
  {
    step: "02",
    title: "You reserve your share",
    text: "Browse open batches, choose a quantity in kg and pay securely before the harvest date.",
  },
  {
    step: "03",
    title: "The harvest comes home",
    text: "The farm picks to confirmed demand, dispatches the batch and tracks every order through delivery.",
  },
];

export default function AboutContent() {
  const reduceMotion = useReducedMotion();
  const roleCtaT = useTranslations("RoleCta");
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const roleCta = getRoleSecondaryCta(
    sessionPending ? null : (session?.user?.role ?? null),
  );
  const roleCtaLabel = roleCtaT(roleCta.audience);
  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <main className="overflow-hidden bg-[#f6f4ec] dark:bg-[#0b1410]">
      <section className="kh-field-bg kh-noise relative isolate overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-60" />
        <div
          aria-hidden="true"
          className="kh-glow pointer-events-none absolute -left-24 top-10 size-96 rounded-full text-lime-300/10"
        />
        <div
          aria-hidden="true"
          className="kh-glow pointer-events-none absolute -right-20 bottom-0 size-[26rem] rounded-full text-amber-300/10"
        />

        <div className="kh-shell relative grid items-center gap-12 py-14 sm:py-18 lg:grid-cols-[1.02fr_0.98fr] lg:py-24">
          <div>
            <motion.span
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3.5 py-1.5 text-[10.5px] font-black uppercase tracking-[0.17em] text-lime-200"
            >
              <Sprout aria-hidden="true" className="size-3.5" />
              Our story
            </motion.span>

            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease }}
              className="kh-display mt-5 max-w-2xl text-[clamp(2.6rem,6vw,4.8rem)] font-bold leading-[1.02]"
            >
              A shorter journey from <span className="text-lime-300">soil to supper.</span>
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.18 }}
              className="mt-5 max-w-xl text-[15px] leading-8 text-emerald-50/75"
            >
              KrishiHaat is a farm-to-home harvest pre-order platform. We connect verified
              farmer groups directly with city buyers, so farms know their demand before
              harvest and families get fresher food at a fair price.
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.26 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <Link href="/batches" className="kh-btn-primary min-h-13 bg-lime-300 text-[#0c2b20] hover:bg-lime-200 dark:bg-lime-300 dark:text-[#0c2b20]">
                Browse harvests
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              {sessionPending ? (
                <div
                  role="status"
                  aria-label={roleCtaT("loading")}
                  className="inline-flex min-h-13 min-w-44 items-center justify-center rounded-full border border-white/20 bg-white/5 px-6"
                >
                  <span className="h-4 w-28 animate-pulse rounded-full bg-white/15" />
                </div>
              ) : (
                <Link
                  href={roleCta.href}
                  className="inline-flex min-h-13 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
                >
                  {roleCtaLabel}
                  <ArrowUpRight aria-hidden="true" className="size-4 text-lime-300" />
                </Link>
              )}
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold text-emerald-50/70"
            >
              <span className="inline-flex items-center gap-2">
                <ShieldCheck aria-hidden="true" className="size-4 text-lime-300" />
                Verified farmer groups
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin aria-hidden="true" className="size-4 text-lime-300" />
                Sourced across Bangladesh
              </span>
            </motion.div>
          </div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.9, rotateY: -8 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 0.85, delay: 0.2, ease }}
            className="relative mx-auto aspect-[5/4] w-full max-w-[32rem] [perspective:1100px]"
          >
            <div className="absolute right-0 top-0 h-[82%] w-[78%] overflow-hidden rounded-[2rem] border border-white/20 shadow-[0_40px_90px_-36px_rgba(0,0,0,0.85)]">
              <Image
                src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1200&q=85"
                alt="Sunlit farmland in Bangladesh"
                fill
                priority
                sizes="(max-width: 1024px) 80vw, 34vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#04120c]/55 to-transparent" />
            </div>

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-0 left-0 w-[52%] overflow-hidden rounded-[1.75rem] border-4 border-[#0c2b20] bg-[#0c2b20] shadow-2xl"
            >
              <div className="relative aspect-[4/3]">
                <Image
                  src="https://images.unsplash.com/photo-1561136594-7f68413baa99?auto=format&fit=crop&w=800&q=85"
                  alt="Fresh tomatoes from a partner farm"
                  fill
                  sizes="(max-width: 1024px) 45vw, 20vw"
                  className="object-cover"
                />
              </div>
              <div className="flex items-center justify-between gap-2 p-3 text-white">
                <span>
                  <strong className="block text-xs font-black">Red Soil Agro</strong>
                  <span className="block text-[10px] text-emerald-50/60">Bogura · Verified</span>
                </span>
                <BadgeCheck aria-hidden="true" className="size-4 text-lime-300" />
              </div>
            </motion.div>

            <motion.div
              animate={reduceMotion ? undefined : { y: [0, 8, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute right-3 top-4 flex items-center gap-2.5 rounded-2xl border border-white/20 bg-white/92 px-3.5 py-2.5 text-[#103c2c] shadow-xl backdrop-blur-md sm:right-4 dark:bg-[#11241a]/92 dark:text-lime-100"
            >
              <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-lime-300/15 dark:text-lime-300">
                <Check aria-hidden="true" className="size-4" />
              </span>
              <span>
                <strong className="block text-xs font-black">Harvested to order</strong>
                <span className="block text-[10px] text-stone-500 dark:text-stone-400">
                  Less waste, more freshness
                </span>
              </span>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-[color:var(--kh-line)] bg-white dark:bg-[#0f1b14]">
        <div className="kh-shell grid grid-cols-2 divide-x divide-[color:var(--kh-line)] lg:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.07 }}
              className="px-4 py-7 text-center sm:py-9"
            >
              <strong className="kh-display block text-3xl font-bold text-[#12362b] sm:text-4xl dark:text-lime-300">
                {stat.value}
              </strong>
              <span className="mt-1.5 block text-[10px] font-black uppercase tracking-[0.13em] text-stone-400 dark:text-stone-500">
                {stat.label}
              </span>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="relative py-16 sm:py-20 lg:py-24">
        <div className="kh-shell grid gap-12 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease }}
            className="relative"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-[0_36px_80px_-42px_rgba(12,43,32,0.55)]">
              <Image
                src="https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=1000&q=85"
                alt="Farmer holding fresh harvest produce"
                fill
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#04120c]/60 via-transparent to-transparent" />
            </div>
            <div className="absolute -bottom-5 -right-2 max-w-[15rem] rounded-2xl border border-[color:var(--kh-line)] bg-white p-4 shadow-xl sm:right-6 dark:bg-[#122119]">
              <p className="kh-display text-lg font-bold leading-snug text-[#12362b] dark:text-stone-100">
                “The farmer knows the demand before the harvest.”
              </p>
              <p className="mt-2 text-[10px] font-black uppercase tracking-[0.13em] text-emerald-700 dark:text-lime-300">
                Why pre-order matters
              </p>
            </div>
          </motion.div>

          <div>
            <p className="kh-eyebrow">Why KrishiHaat exists</p>
            <h2 className="kh-display mt-4 text-[clamp(2.1rem,4.2vw,3.3rem)] font-bold text-[#12362b] dark:text-stone-50">
              Good food shouldn&apos;t lose its story on the way to the city.
            </h2>
            <div className="mt-5 space-y-4 text-sm leading-7.5 text-stone-600 sm:text-[15px] dark:text-stone-400">
              <p>
                In Bangladesh, mangoes, lychees, aromatic rice, honey and river fish often
                pass through three or four middlemen before reaching a city kitchen. Farmers
                receive a small share of the final price, while buyers pay more for produce
                they cannot trace.
              </p>
              <p>
                KrishiHaat flips that journey. Verified farmer groups publish upcoming
                harvests before they are picked. Buyers reserve a quantity in kilograms and
                pay online. The farm receives confirmed demand early and delivers fresh
                produce directly to the people who reserved it.
              </p>
            </div>

            <div className="mt-8 space-y-3">
              {journey.map((item, index) => (
                <motion.div
                  key={item.step}
                  initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="kh-card flex gap-4 rounded-2xl p-4 transition-transform duration-300 hover:-translate-y-1 sm:p-5"
                >
                  <span className="kh-display flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#103c2c] text-sm font-bold text-lime-200 dark:bg-lime-300 dark:text-[#0c2b20]">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="text-sm font-black text-[#12362b] dark:text-stone-100">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-5.5 text-stone-500 dark:text-stone-400">
                      {item.text}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-[color:var(--kh-line)] bg-white py-16 dark:bg-[#0f1b14] sm:py-20 lg:py-24">
        <div className="kh-shell">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="kh-eyebrow justify-center">What we stand for</p>
            <h2 className="kh-display mt-4 text-[clamp(2.1rem,4.2vw,3.3rem)] font-bold text-[#12362b] dark:text-stone-50">
              Built around farmers, designed for families.
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.article
                  key={value.title}
                  initial={reduceMotion ? false : { opacity: 0, y: 28, rotateX: -8 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.6, delay: index * 0.1, ease }}
                  whileHover={reduceMotion ? undefined : { y: -8, rotateY: index === 1 ? 0 : index === 0 ? 3 : -3 }}
                  style={{ transformStyle: "preserve-3d", perspective: 900 }}
                  className="kh-card kh-lift rounded-[1.75rem] p-6 sm:p-7"
                >
                  <span className={`flex size-13 items-center justify-center rounded-2xl ${value.accent}`}>
                    <Icon aria-hidden="true" className="size-5.5" />
                  </span>
                  <h3 className="kh-display mt-5 text-xl font-bold text-[#12362b] dark:text-stone-100">
                    {value.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-7 text-stone-500 dark:text-stone-400">
                    {value.text}
                  </p>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 lg:py-24">
        <div className="kh-shell">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div className="lg:sticky lg:top-28">
              <p className="kh-eyebrow">Trust, by construction</p>
              <h2 className="kh-display mt-4 text-[clamp(2rem,4vw,3.1rem)] font-bold text-[#12362b] dark:text-stone-50">
                Every batch has a paper trail and a person behind it.
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-stone-600 dark:text-stone-400">
                From operator verification to atomic stock updates at payment, the platform
                is designed so buyers can reserve with confidence and farmers can plan with
                certainty.
              </p>
              <div className="mt-7 inline-flex items-center gap-3 rounded-2xl border border-[color:var(--kh-line)] bg-white/60 p-3.5 backdrop-blur dark:bg-white/[0.04]">
                <span className="flex size-10 items-center justify-center rounded-xl bg-lime-100 text-emerald-800 dark:bg-lime-300/12 dark:text-lime-300">
                  <Users aria-hidden="true" className="size-5" />
                </span>
                <span className="text-xs font-bold leading-5 text-[#12362b] dark:text-stone-200">
                  A community of growers and buyers
                  <span className="block text-[10.5px] font-medium text-stone-500 dark:text-stone-400">
                    Growing together across 18+ districts
                  </span>
                </span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {trustPoints.map((point, index) => {
                const Icon = point.icon;
                return (
                  <motion.div
                    key={point.title}
                    initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, delay: index * 0.08 }}
                    className="kh-card rounded-[1.5rem] p-5 transition-transform duration-300 hover:-translate-y-1 sm:p-6"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
                        <Icon aria-hidden="true" className="size-5" />
                      </span>
                      <h3 className="text-sm font-black text-[#12362b] dark:text-stone-100">
                        {point.title}
                      </h3>
                    </div>
                    <p className="mt-3 text-xs leading-6 text-stone-500 dark:text-stone-400">
                      {point.text}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-16 sm:pb-20 lg:pb-24">
        <div className="kh-shell">
          <div className="kh-field-bg kh-noise relative overflow-hidden rounded-[2rem] px-6 py-12 text-white shadow-[0_36px_80px_-44px_rgba(12,43,32,0.8)] sm:rounded-[2.5rem] sm:px-10 sm:py-14 lg:flex lg:items-center lg:justify-between lg:gap-10 lg:px-14">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-50" />
            <div className="relative max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.15em] text-lime-200">
                <Leaf aria-hidden="true" className="size-3.5" />
                Join the harvest
              </p>
              <h2 className="kh-display mt-4 text-[clamp(2rem,4vw,3.2rem)] font-bold leading-[1.08]">
                Taste the difference of direct trade.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/70">
                Reserve this season&apos;s harvest from a verified farm, or register your
                farmer group and list your next batch on KrishiHaat.
              </p>
            </div>
            <div className="relative mt-7 flex flex-col gap-3 sm:flex-row lg:mt-0 lg:shrink-0">
              <Link
                href="/batches"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-lime-300 px-6 text-sm font-black text-[#0c2b20] transition hover:-translate-y-0.5 hover:bg-lime-200"
              >
                Browse harvests
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              {sessionPending ? (
                <div
                  role="status"
                  aria-label={roleCtaT("loading")}
                  className="inline-flex min-h-12 min-w-44 items-center justify-center rounded-full border border-white/20 bg-white/5 px-6"
                >
                  <span className="h-4 w-28 animate-pulse rounded-full bg-white/15" />
                </div>
              ) : (
                <Link
                  href={roleCta.href}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
                >
                  {roleCta.audience === "guest"
                    ? "Create an account"
                    : roleCtaLabel}
                  <ArrowUpRight aria-hidden="true" className="size-4 text-lime-300" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
