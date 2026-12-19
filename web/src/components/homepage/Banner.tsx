"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Leaf,
  MapPin,
  ShieldCheck,
  ShoppingBasket,
  Sprout,
} from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

const CROPS = [
  {
    emoji: "🥬",
    name: "Green spinach",
    price: 45,
    place: "Rangpur",
    stock: 120,
    glow: "#a3e635",
    image:
      "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=900&q=80",
  },
  {
    emoji: "🍅",
    name: "Ripe tomato",
    price: 60,
    place: "Bogura",
    stock: 340,
    glow: "#fb7185",
    image:
      "https://images.unsplash.com/photo-1561136594-7f68413baa99?auto=format&fit=crop&w=900&q=80",
  },
  {
    emoji: "🥕",
    name: "Sweet carrot",
    price: 55,
    place: "Jashore",
    stock: 210,
    glow: "#fb923c",
    image:
      "https://images.unsplash.com/photo-1447175008436-054170c2e979?auto=format&fit=crop&w=900&q=80",
  },
  {
    emoji: "🍆",
    name: "Purple brinjal",
    price: 50,
    place: "Cumilla",
    stock: 180,
    glow: "#c084fc",
    image:
      "https://images.unsplash.com/photo-1615484477778-ca3b77940c25?auto=format&fit=crop&w=900&q=80",
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

function Orbiter({
  angle,
  offset,
  emoji,
  label,
  active,
  onSelect,
  stageWidth,
  stageHeight,
}: {
  angle: MotionValue<number>;
  offset: number;
  emoji: string;
  label: string;
  active: boolean;
  onSelect: () => void;
  stageWidth: number;
  stageHeight: number;
}) {
  const depth = useTransform(angle, (a) => Math.sin(a + offset));
  const x = useTransform(
    angle,
    (a) => Math.cos(a + offset) * stageWidth * 0.44,
  );
  const y = useTransform(depth, (d) => d * stageHeight * 0.28);
  const scale = useTransform(depth, [-1, 1], [0.62, 1.12]);
  const opacity = useTransform(depth, [-1, 1], [0.45, 1]);
  const zIndex = useTransform(depth, (d) => (d > 0 ? 30 : 5));

  return (
    <motion.div
      style={{ zIndex }}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <motion.button
        type="button"
        onClick={onSelect}
        aria-label={`Show ${label}`}
        aria-pressed={active}
        style={{ x, y, scale, opacity }}
        className={`grid size-13 place-items-center rounded-2xl border text-2xl shadow-[0_18px_40px_-18px_rgba(0,0,0,0.8)] backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-lime-300 sm:size-16 sm:text-3xl ${
          active
            ? "border-lime-300/70 bg-lime-300/25"
            : "border-white/15 bg-white/10 hover:bg-white/20"
        }`}
      >
        <span aria-hidden="true">{emoji}</span>
      </motion.button>
    </motion.div>
  );
}

export default function Banner() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { margin: "200px 0px" });
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
  const locale = useLocale();
  const t = useTranslations("Banner");
  const cropNames = [t("crop"), t("tomato"), t("carrot"), t("brinjal")];
  const cropPlaces = [t("district"), t("bogura"), t("jashore"), t("cumilla")];
  const crop = CROPS[active];

  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 120, damping: 16 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-14, 14]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [10, -10]), spring);

  const angle = useMotionValue(0.6);
  useAnimationFrame((_, delta) => {
    if (!inView || reduceMotion || paused) return;
    angle.set(angle.get() + delta * 0.00035);
  });

  useEffect(() => {
    if (!inView || reduceMotion || paused) return;
    const id = setInterval(() => setActive((i) => (i + 1) % CROPS.length), 4200);
    return () => clearInterval(id);
  }, [inView, reduceMotion, paused, active]);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      setStageSize((previous) =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height },
      );
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - b.left) / b.width - 0.5);
    py.set((e.clientY - b.top) / b.height - 0.5);
  };

  const stats = [
    { value: "06", label: t("liveHarvests") },
    { value: "64", label: t("districtsCount") },
    { value: "0", label: t("middlemen") },
  ];

  return (
    <section
      ref={sectionRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
      className="kh-field-bg kh-noise relative isolate overflow-hidden text-white"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-70" />

      <motion.div
        aria-hidden="true"
        initial={{ color: "rgba(0, 0, 0, 0)" }}
        animate={{ color: crop.glow }}
        transition={{ duration: 1.1 }}
        className="kh-glow absolute -right-16 top-[-8%] -z-10 size-[34rem] rounded-full opacity-20"
      />
      <div
        aria-hidden="true"
        className="kh-glow absolute -left-32 top-1/3 -z-10 size-96 rounded-full text-emerald-400/10"
      />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-[46%] overflow-hidden [perspective:420px]"
      >
        <motion.div
          className="absolute -left-1/2 bottom-0 h-[230%] w-[200%] origin-bottom"
          style={{
            rotateX: 68,
            maskImage: "linear-gradient(to top, black 12%, transparent 82%)",
          }}
        >
          <motion.div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "repeating-linear-gradient(90deg, rgba(201,242,122,.24) 0 1.5px, transparent 1.5px 80px), repeating-linear-gradient(0deg, rgba(201,242,122,.17) 0 1.5px, transparent 1.5px 80px)",
            }}
            animate={
              !inView || reduceMotion ? undefined : { y: ["0px", "80px"] }
            }
            transition={{ duration: 3.2, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      </div>

      <div className="kh-shell relative grid min-h-[calc(100svh-8.5rem)] items-center gap-10 py-14 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:py-16 xl:gap-10">
        <div className="max-w-2xl">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
            className="inline-flex items-center gap-2.5 rounded-full border border-lime-300/25 bg-lime-300/10 py-1.5 pl-2 pr-4 text-[11px] font-bold tracking-[0.08em] text-lime-100 backdrop-blur-md"
          >
            <span className="relative flex size-5 items-center justify-center rounded-full bg-lime-300 text-[#0c2b20]">
              <Sprout aria-hidden="true" className="size-3" />
            </span>
            {t("eyebrow")}
            <span className="ml-1 hidden size-1 rounded-full bg-lime-300/60 sm:block" />
            <span className="hidden font-black uppercase tracking-[0.16em] text-lime-300 sm:inline">
              2026 season
            </span>
          </motion.div>

          <h1 className="kh-display mt-6 text-[clamp(2.9rem,7.2vw,5.5rem)] font-bold">
            <span className="sr-only">
              {t("title")} {t("titleAccent")}
            </span>
            {[t("title"), t("titleAccent")].map((line, row) => (
              <span
                key={line}
                aria-hidden="true"
                className="block overflow-hidden pb-2 [perspective:800px]"
              >
                {line.split(" ").map((word, w) => (
                  <span key={`${word}-${w}`} className="mr-[0.22em] inline-block whitespace-nowrap">
                    {locale === "bn" ? (
                      <motion.span
                        initial={reduceMotion ? false : { y: "110%", rotateX: -80 }}
                        animate={{
                          y: 0,
                          rotateX: 0,
                          ...(row && !reduceMotion
                            ? { color: ["#d9ff9a", "#ffffff", "#d9ff9a"] }
                            : {}),
                        }}
                        transition={{
                          y: { duration: 0.85, delay: row * 0.24 + w * 0.12, ease: EASE },
                          rotateX: { duration: 0.85, delay: row * 0.24 + w * 0.12, ease: EASE },
                          color: {
                            duration: 4,
                            delay: 1.2 + w * 0.3,
                            repeat: Infinity,
                            ease: "easeInOut",
                          },
                        }}
                        className={`inline-block origin-bottom ${row ? "text-lime-300" : ""}`}
                      >
                        {word}
                      </motion.span>
                    ) : (
                      [...word].map((char, i) => {
                        const delay = row * 0.24 + (w * 6 + i) * 0.035;
                        return (
                          <motion.span
                            key={i}
                            initial={reduceMotion ? false : { y: "110%", rotateX: -90 }}
                            animate={{
                              y: 0,
                              rotateX: 0,
                              ...(row && !reduceMotion
                                ? { color: ["#d9ff9a", "#ffffff", "#d9ff9a"] }
                                : {}),
                            }}
                            transition={{
                              y: { duration: 0.8, delay, ease: EASE },
                              rotateX: { duration: 0.8, delay, ease: EASE },
                              color: {
                                duration: 3.8,
                                delay: 1.4 + i * 0.06,
                                repeat: Infinity,
                                repeatDelay: 2.5,
                              },
                            }}
                            className={`inline-block origin-bottom ${row ? "text-lime-300" : ""}`}
                          >
                            {char}
                          </motion.span>
                        );
                      })
                    )}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <div className="mt-3 h-9 overflow-hidden text-lg font-bold [perspective:600px] sm:text-xl">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${crop.name}-${active}`}
                initial={reduceMotion ? false : { y: 26, rotateX: -70, opacity: 0 }}
                animate={{ y: 0, rotateX: 0, opacity: 1 }}
                exit={reduceMotion ? undefined : { y: -26, rotateX: 70, opacity: 0 }}
                transition={{ duration: 0.38, ease: EASE }}
                style={{ color: crop.glow }}
                className="inline-flex items-center gap-2"
              >
                <span aria-hidden="true">{crop.emoji}</span>
                {cropNames[active]} {t("from")} {cropPlaces[active]}
              </motion.p>
            </AnimatePresence>
          </div>

          <p className="mt-4 max-w-xl text-base leading-8 text-emerald-50/78 sm:text-[17px]">
            {t("description")}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -4, 0] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex"
            >
              {!reduceMotion && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-lime-300/60"
                  animate={{ scale: [1, 1.16], opacity: [0.65, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              <Link
                href="/batches"
                className="group relative inline-flex min-h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-full bg-lime-300 px-7 text-sm font-black text-[#0c2b20] shadow-[0_18px_50px_-18px_rgba(201,242,122,0.9)] transition hover:-translate-y-0.5 hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
              >
                {!reduceMotion && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/70 to-transparent [animation:kh-shine_4.5s_ease-in-out_infinite]"
                  />
                )}
                <span className="relative">{t("browse")}</span>
                <ArrowRight
                  aria-hidden="true"
                  className="relative size-4 transition-transform group-hover:translate-x-1"
                />
              </Link>
            </motion.div>

            <div className="relative flex overflow-hidden rounded-full p-[1.5px] transition hover:-translate-y-0.5">
              <motion.span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 aspect-square w-[130%] bg-[conic-gradient(transparent_0deg,#c9f27a_90deg,transparent_180deg,#f0b85a_270deg,transparent_360deg)]"
                style={{ x: "-50%", y: "-50%" }}
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
              />
              <Link
                href="/register"
                className="relative inline-flex min-h-[3.3rem] w-full items-center justify-center gap-2 rounded-full bg-[#0a2419] px-7 text-sm font-bold text-white transition hover:bg-[#113a2a] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-lime-300"
              >
                {t("sell")}
                <Leaf aria-hidden="true" className="size-4 text-lime-300" />
              </Link>
            </div>
          </div>

          <div className="mt-8 inline-flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-emerald-50/75">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck aria-hidden="true" className="size-4 text-lime-300" />
              {t("verified")}
            </span>
            <span className="hidden h-3 w-px bg-white/20 sm:block" />
            <span className="inline-flex items-center gap-2">
              <ShoppingBasket aria-hidden="true" className="size-4 text-lime-300" />
              {t("secure")}
            </span>
          </div>

          <dl className="mt-8 grid max-w-lg grid-cols-3 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white/[0.045] backdrop-blur-md">
            {stats.map((stat) => (
              <div key={stat.label} className="px-3 py-3.5 text-center sm:px-5 sm:text-left">
                <dt className="order-2 mt-0.5 block text-[10px] font-bold uppercase tracking-[0.12em] text-emerald-50/60 sm:text-[10.5px]">
                  {stat.label}
                </dt>
                <dd className="kh-display text-2xl font-bold text-lime-300 sm:text-3xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <motion.div
          ref={stageRef}
          initial={reduceMotion ? false : { opacity: 0, scale: 0.86, rotateY: -8 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1, delay: 0.15, ease: EASE }}
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          className="relative mx-auto aspect-square w-full max-w-[33rem] [perspective:1200px]"
        >
          <div
            aria-hidden="true"
            className="absolute left-[6%] top-[20%] h-[60%] w-[88%] rounded-[50%] border border-dashed border-lime-200/20"
          />
          <motion.div
            aria-hidden="true"
            className="kh-spin-slow absolute inset-[12%] rounded-full border border-white/[0.07]"
          />
          <div
            aria-hidden="true"
            className="absolute bottom-[8%] left-1/2 h-14 w-[62%] -translate-x-1/2 rounded-[50%] bg-black/45 blur-2xl"
          />

          {CROPS.map((c, i) => (
            <Orbiter
              key={c.name}
              angle={angle}
              offset={(i / CROPS.length) * Math.PI * 2}
              emoji={c.emoji}
              label={c.name}
              active={active === i}
              onSelect={() => setActive(i)}
              stageWidth={stageSize.width}
              stageHeight={stageSize.height}
            />
          ))}

          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="absolute inset-x-[15%] inset-y-[12%] z-20 sm:inset-x-[16%]"
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.article
                key={crop.name}
                initial={reduceMotion ? { opacity: 0 } : { rotateY: 88, opacity: 0, scale: 0.94 }}
                animate={{ rotateY: 0, opacity: 1, scale: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { rotateY: -88, opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.65, ease: EASE }}
                style={{ transformStyle: "preserve-3d" }}
                className="absolute inset-0 overflow-hidden rounded-[2rem] border border-white/20 bg-[#123326] shadow-[0_45px_90px_-30px_rgba(0,0,0,0.9)]"
              >
                <Image
                  src={crop.image}
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 1024px) 70vw, 32vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#04120c] via-[#04120c]/35 to-[#04120c]/15" />

                <div
                  className="absolute inset-x-0 top-0 flex items-start justify-between p-4 sm:p-5"
                  style={{ transform: "translateZ(45px)" }}
                >
                  <span className="rounded-full bg-lime-300 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-[#0c2b20] shadow-lg">
                    {t("harvestAvailable")}
                  </span>
                  <span className="flex size-10 items-center justify-center rounded-full border border-white/25 bg-white/15 text-xl shadow-lg backdrop-blur-md">
                    <span aria-hidden="true">{crop.emoji}</span>
                  </span>
                </div>

                <div
                  className="absolute inset-x-0 bottom-0 p-4 sm:p-6"
                  style={{ transform: "translateZ(55px)" }}
                >
                  <div className="rounded-2xl border border-white/15 bg-black/25 p-4 backdrop-blur-xl sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="kh-display text-xl font-bold leading-tight sm:text-2xl">
                          {cropNames[active]}
                        </h2>
                        <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-50/75">
                          <MapPin aria-hidden="true" className="size-3.5 text-lime-300" />
                          {cropPlaces[active]}
                        </p>
                      </div>
                      <p className="shrink-0 text-right text-xl font-black text-lime-300 sm:text-2xl">
                        ৳{crop.price}
                        <span className="block text-[10px] font-semibold text-emerald-50/60">/ kg</span>
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-[11px] font-semibold text-emerald-50/75">
                      <span>{t("available", { count: crop.stock })}</span>
                      <span className="inline-flex items-center gap-1.5 text-lime-200">
                        <ShieldCheck aria-hidden="true" className="size-3.5" />
                        {t("farmVerified")}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </motion.div>

          <motion.div
            animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-0 top-[19%] z-30 hidden items-center gap-2.5 rounded-2xl border border-white/20 bg-white/12 px-3.5 py-2.5 text-xs font-bold shadow-2xl backdrop-blur-xl sm:flex"
          >
            <span className="flex size-8 items-center justify-center rounded-xl bg-lime-300 text-[#0c2b20]">
              <ShieldCheck aria-hidden="true" className="size-4" />
            </span>
            <span>
              <span className="block">{t("farmVerified")}</span>
              <span className="block text-[10px] font-medium text-emerald-50/60">
                {t("directTrade")}
              </span>
            </span>
          </motion.div>

          <motion.div
            animate={reduceMotion ? undefined : { y: [0, 8, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            className="absolute bottom-[17%] right-0 z-30 hidden items-center gap-2 rounded-2xl border border-white/20 bg-white/12 px-3.5 py-2.5 text-xs font-bold shadow-2xl backdrop-blur-xl sm:flex"
          >
            <Sprout aria-hidden="true" className="size-4 text-lime-300" />
            {t("directSource")}
          </motion.div>
        </motion.div>
      </div>

      <a
        href="#latest-harvests"
        aria-label={t("scrollExplore")}
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.18em] text-emerald-50/55 transition-colors hover:text-lime-300 xl:flex"
      >
        {t("scrollExplore")}
        <span className="kh-scroll-cue flex h-8 w-5 justify-center overflow-hidden rounded-full border border-white/25 pt-1.5">
          <span className="block h-2 w-0.5 rounded-full bg-lime-300" />
        </span>
        <ArrowDown aria-hidden="true" className="hidden size-3" />
      </a>
    </section>
  );
}
