"use client";

import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowRight, Leaf, MapPin, ShieldCheck, ShoppingBasket } from "lucide-react";
import { useEffect, useState, type PointerEvent } from "react";
import { useLocale, useTranslations } from "next-intl";

// Sample data: replace with your real batches.
const CROPS = [
  { emoji: "🥬", name: "Green spinach", price: 45, place: "Rangpur", stock: 120, glow: "#a3e635" },
  { emoji: "🍅", name: "Ripe tomato", price: 60, place: "Bogura", stock: 340, glow: "#fb7185" },
  { emoji: "🥕", name: "Sweet carrot", price: 55, place: "Jashore", stock: 210, glow: "#fb923c" },
  { emoji: "🍆", name: "Purple brinjal", price: 50, place: "Cumilla", stock: 180, glow: "#c084fc" },
];

const EASE = [0.22, 1, 0.36, 1] as const;

function Orbiter({
  angle,
  offset,
  emoji,
  label,
  onSelect,
}: {
  angle: MotionValue<number>;
  offset: number;
  emoji: string;
  label: string;
  onSelect: () => void;
}) {
  const depth = useTransform(angle, (a) => Math.sin(a + offset)); // -1 back, 1 front
  const left = useTransform(angle, (a) => `${50 + Math.cos(a + offset) * 43}%`);
  const top = useTransform(depth, (d) => `${52 + d * 27}%`);
  const scale = useTransform(depth, [-1, 1], [0.6, 1.15]);
  const opacity = useTransform(depth, [-1, 1], [0.5, 1]);
  const zIndex = useTransform(depth, (d) => (d > 0 ? 30 : 5));

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      aria-label={`Show ${label}`}
      style={{ left, top, scale, opacity, zIndex, x: "-50%", y: "-50%" }}
      className="absolute grid size-14 place-items-center rounded-2xl border border-white/20 bg-white/15 text-3xl shadow-2xl backdrop-blur-md focus-visible:outline-2 focus-visible:outline-lime-300 sm:size-18 sm:text-4xl"
    >
      {emoji}
    </motion.button>
  );
}

export default function Banner() {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const locale = useLocale();
  const t = useTranslations("Banner");
  const cropNames = [t("crop"), t("tomato"), t("carrot"), t("brinjal")];
  const cropPlaces = [t("district"), t("bogura"), t("jashore"), t("cumilla")];
  const crop = CROPS[active];

  // Pointer tilt, updated without re-rendering
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spring = { stiffness: 120, damping: 16 };
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-16, 16]), spring);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [12, -12]), spring);

  const angle = useMotionValue(0.6);
  useAnimationFrame((_, delta) => {
    if (!reduceMotion && !paused) angle.set(angle.get() + delta * 0.00035);
  });

  useEffect(() => {
    if (reduceMotion || paused) return;
    const id = setInterval(() => setActive((i) => (i + 1) % CROPS.length), 3800);
    return () => clearInterval(id);
  }, [reduceMotion, paused, active]);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduceMotion || e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - b.left) / b.width - 0.5);
    py.set((e.clientY - b.top) / b.height - 0.5);
  };

  return (
    <section
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        px.set(0);
        py.set(0);
      }}
      className="relative isolate overflow-hidden bg-[#062a1e] text-white"
    >
      {/* Glow that takes the colour of the current crop */}
      <motion.div
        aria-hidden="true"
        animate={{ backgroundColor: crop.glow }}
        transition={{ duration: 1 }}
        className="absolute right-[5%] top-[12%] -z-10 size-112 rounded-full opacity-25 blur-[120px]"
      />

      {/* 3D field: furrows rolling toward the viewer */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[45%] overflow-hidden perspective-[420px]">
        <motion.div
          className="absolute -left-1/2 bottom-0 h-[220%] w-[200%] origin-bottom"
          style={{
            rotateX: 68,
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(163,230,53,.22) 0 2px, transparent 2px 80px), repeating-linear-gradient(0deg, rgba(163,230,53,.18) 0 2px, transparent 2px 80px)",
            maskImage: "linear-gradient(to top, black 20%, transparent 85%)",
          }}
          animate={reduceMotion ? undefined : { backgroundPositionY: ["0px", "80px"] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div className="mx-auto grid min-h-[calc(100vh-112px)] max-w-7xl items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-[clamp(3rem,7.5vw,5.8rem)] font-black leading-[0.95] tracking-[-0.055em]">
            <span className="sr-only">{t("title")} {t("titleAccent")}</span>
            {[t("title"), t("titleAccent")].map((line, row) => (
              <span key={line} aria-hidden="true" className="block overflow-hidden pb-2 perspective-midrange">
                {line.split(" ").map((word, w) => (
                  <span key={word} className="mr-[0.25em] inline-block whitespace-nowrap">
                    {locale === "bn" ? (
                      <motion.span
                        initial={reduceMotion ? false : { y: "110%", rotateX: -90 }}
                        animate={{
                          y: 0,
                          rotateX: 0,
                          ...(row && !reduceMotion ? { color: ["#bef264", "#ffffff", "#bef264"] } : {}),
                        }}
                        transition={{
                          y: { duration: 0.8, delay: row * 0.3 + w * 0.12, ease: EASE },
                          rotateX: { duration: 0.8, delay: row * 0.3 + w * 0.12, ease: EASE },
                        }}
                        className={`inline-block origin-bottom ${row ? "text-lime-300" : ""}`}
                      >
                        {word}
                      </motion.span>
                    ) : ([...word].map((char, i) => {
                      const delay = row * 0.3 + (w * 6 + i) * 0.04;
                      return (
                        <motion.span
                          key={i}
                          initial={reduceMotion ? false : { y: "110%", rotateX: -90 }}
                          animate={{
                            y: 0,
                            rotateX: 0,
                            ...(row && !reduceMotion ? { color: ["#bef264", "#ffffff", "#bef264"] } : {}),
                          }}
                          transition={{
                            y: { duration: 0.8, delay, ease: EASE },
                            rotateX: { duration: 0.8, delay, ease: EASE },
                            color: { duration: 1.2, delay: 1.5 + i * 0.1 + w * 0.5, repeat: Infinity, repeatDelay: 3 },
                          }}
                          className={`inline-block origin-bottom ${row ? "text-lime-300" : ""}`}
                        >
                          {char}
                        </motion.span>
                      );
                    }))}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          {/* Changes together with the 3D card */}
          <div className="mt-4 h-9 overflow-hidden text-xl font-bold sm:text-2xl perspective-[600px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${crop.name}-${active}`}
                initial={reduceMotion ? false : { y: 30, rotateX: -80, opacity: 0 }}
                animate={{ y: 0, rotateX: 0, opacity: 1 }}
                exit={reduceMotion ? undefined : { y: -30, rotateX: 80, opacity: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
                style={{ color: crop.glow }}
              >
                {crop.emoji} {cropNames[active]} {t("from")} {cropPlaces[active]}
              </motion.p>
            </AnimatePresence>
          </div>

          <p className="mt-4 max-w-xl text-lg leading-8 text-emerald-50/80">
            {t("description").split(" ").map((word, i) => (
              <span key={i}>
                <motion.span
                  initial={reduceMotion ? false : { opacity: 0, y: 12, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 0.5, delay: 0.9 + i * 0.05 }}
                  className="inline-block"
                >
                  {word}
                </motion.span>{" "}
              </span>
            ))}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            {/* Primary: floating, pulsing ring, shine sweep, nudging arrow */}
            <motion.div
              animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="relative flex"
            >
              {!reduceMotion && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border-2 border-lime-300"
                  animate={{ scale: [1, 1.18], opacity: [0.8, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                />
              )}
              <Link
                href="/batches"
                className="relative inline-flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full bg-lime-300 px-7 font-bold text-[#062a1e] shadow-[0_0_40px_-8px_rgba(190,242,100,0.7)] transition hover:scale-105 hover:bg-lime-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
              >
                {!reduceMotion && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/80 to-transparent"
                    style={{ skewX: -20 }}
                    animate={{ x: ["-150%", "450%"] }}
                    transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 1.3, ease: "easeInOut" }}
                  />
                )}
                <span className="relative">{t("browse")}</span>
                <motion.span
                  aria-hidden="true"
                  className="relative"
                  animate={reduceMotion ? undefined : { x: [0, 6, 0] }}
                  transition={{ duration: 0.9, repeat: Infinity }}
                >
                  <ArrowRight className="size-4" />
                </motion.span>
              </Link>
            </motion.div>

            {/* Secondary: rotating light border, swaying leaf */}
            <div className="relative flex overflow-hidden rounded-full p-0.5 transition hover:scale-105">
              <motion.span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 aspect-square w-[120%] bg-[conic-gradient(transparent_0deg,#bef264_90deg,transparent_180deg,#fde047_270deg,transparent_360deg)]"
                style={{ x: "-50%", y: "-50%" }}
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              />
              <Link
                href="/register"
                className="relative inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-[#0b3a2a] px-7 font-bold hover:bg-[#10503a] focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-lime-300"
              >
                {t("sell")}
                <motion.span
                  aria-hidden="true"
                  animate={reduceMotion ? undefined : { rotate: [-20, 20, -20] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                >
                  <Leaf className="size-4 text-lime-300" />
                </motion.span>
              </Link>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-6 text-sm font-semibold text-emerald-50/80">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck aria-hidden="true" className="size-4 text-lime-300" />
              {t("verified")}
            </span>
            <span className="inline-flex items-center gap-2">
              <ShoppingBasket aria-hidden="true" className="size-4 text-lime-300" />
              {t("secure")}
            </span>
          </div>
        </div>

        {/* 3D stage */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2, ease: EASE }}
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          className="relative mx-auto aspect-square w-full max-w-140 perspective-[1100px]"
        >
          <div
            aria-hidden="true"
            className="absolute left-[7%] top-[25%] h-[54%] w-[86%] rounded-[50%] border border-dashed border-lime-200/30"
          />

          {CROPS.map((c, i) => (
            <Orbiter
              key={c.name}
              angle={angle}
              offset={(i / CROPS.length) * Math.PI * 2}
              emoji={c.emoji}
              label={c.name}
              onSelect={() => setActive(i)}
            />
          ))}

          <motion.div
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="absolute inset-x-[19%] inset-y-[14%] z-20"
          >
            <AnimatePresence initial={false}>
              <motion.article
                key={crop.name}
                initial={reduceMotion ? { opacity: 0 } : { rotateY: 100, opacity: 0 }}
                animate={{ rotateY: 0, opacity: 1 }}
                exit={reduceMotion ? { opacity: 0 } : { rotateY: -100, opacity: 0 }}
                transition={{ duration: 0.7, ease: EASE }}
                style={{ transformStyle: "preserve-3d" }}
                className="absolute inset-0 flex flex-col rounded-[2rem] border border-white/20 bg-linear-to-br from-white/20 to-white/5 p-5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.8)] backdrop-blur-xl sm:p-7"
              >
                <span className="self-start rounded-full bg-lime-300 px-3 py-1.5 text-xs font-bold text-[#062a1e]">
                  {t("harvestAvailable")}
                </span>

                <div className="my-auto grid place-items-center" style={{ transform: "translateZ(70px)" }}>
                  <motion.span
                    aria-hidden="true"
                    animate={reduceMotion ? undefined : { y: [0, -12, 0], rotate: [-5, 5, -5] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="text-[clamp(4.5rem,14vw,8.5rem)] leading-none drop-shadow-[0_24px_20px_rgba(0,0,0,0.5)]"
                  >
                    {crop.emoji}
                  </motion.span>
                </div>

                <div style={{ transform: "translateZ(40px)" }}>
                  <h2 className="text-xl font-black sm:text-2xl">{cropNames[active]}</h2>
                  <p className="mt-1 text-2xl font-black text-lime-300">
                    ৳{crop.price}
                    <span className="text-sm font-semibold text-emerald-50/70"> / kg</span>
                  </p>
                  <div className="mt-3 flex justify-between border-t border-white/20 pt-3 text-xs font-semibold text-emerald-50/80">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin aria-hidden="true" className="size-3.5" />
                      {cropPlaces[active]}
                    </span>
                    <span>{t("available", { count: crop.stock })}</span>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}