"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowUpRight,
  Bot,
  Leaf,
  LoaderCircle,
  MapPin,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { OPEN_BATCHES } from "@/data/mockBatches";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}

const SUGGESTIONS = [
  "What is fresh for pre-order this week?",
  "Suggest a low-budget vegetable harvest.",
  "Which batches come from Rajshahi or Bogura?",
  "How does pre-order and payment work?",
];

function buildDemoReply(question: string): string {
  const lower = question.toLowerCase();
  const open = OPEN_BATCHES;

  if (/(how|pay|order|book|reserve|deliver|work|ssl)/.test(lower)) {
    return [
      "Here is how a KrishiHaat pre-order works:",
      "1. Pick an open harvest batch and check its district, harvest date and minimum order.",
      "2. Reserve your quantity in kg — the platform calculates the subtotal plus the flat delivery charge.",
      "3. Pay securely through SSLCommerz. Stock is allocated only after the payment is validated.",
      "4. The farm harvests to confirmed demand, dispatches the batch and the operator marks it delivered.",
      "",
      "Only buyer accounts can place pre-orders. You can explore the current harvests at /batches.",
    ].join("\n");
  }

  if (/(sell|operator|farmer|register|list|post)/.test(lower)) {
    return [
      "Farmer groups and agro-entrepreneurs can join KrishiHaat as an Operator:",
      "1. Register and choose the Operator account type, adding your farm or group name.",
      "2. Wait for the KrishiHaat admin team to verify your account.",
      "3. Once verified, add a harvest batch with crop, district, harvest date, total kg, price per kg, minimum order and delivery charge.",
      "4. Track buyer orders and move the batch from open to dispatched to delivered.",
      "",
      "Start at /register and select Operator as your account type.",
    ].join("\n");
  }

  if (/(mango|fruit|himsagar)/.test(lower)) {
    const fruit = open.filter((batch) => batch.category.en === "Fruit");
    const picks = fruit.length ? fruit : open.slice(0, 2);
    return [
      "Fruit harvests to watch:",
      ...picks.map(
        (batch) =>
          `• ${batch.title.en} — ${batch.district.en} · ৳${batch.price}/kg · ${batch.stock} kg available · harvest ${batch.date.en}`,
      ),
      "",
      "Open the batch page for farm details and the minimum order quantity before you reserve.",
    ].join("\n");
  }

  const districtMatch = open.find((batch) =>
    lower.includes(batch.district.en.toLowerCase()),
  );
  if (districtMatch) {
    return [
      `Harvests from ${districtMatch.district.en}:`,
      ...open
        .filter((batch) => batch.district.en === districtMatch.district.en)
        .map(
          (batch) =>
            `• ${batch.title.en} — ৳${batch.price}/kg · ${batch.stock} kg available · harvest ${batch.date.en}`,
        ),
      "",
      `View full details: /batches/${districtMatch.id}`,
    ].join("\n");
  }

  if (/(budget|cheap|low|affordable|vegetable|spinach|tomato|carrot|potato|cucumber|cauliflower)/.test(lower)) {
    const picks = [...open]
      .filter((batch) =>
        /(vegetable|spinach|tomato|carrot|potato|cucumber|cauliflower)/.test(lower)
          ? batch.category.en === "Vegetable"
          : true,
      )
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
    return [
      "Budget-friendly vegetable harvests:",
      ...picks.map(
        (batch) =>
          `• ${batch.title.en} (${batch.district.en}) — ৳${batch.price}/kg · min ${batch.minOrderKg} kg · ${batch.stock} kg available`,
      ),
      "",
      "Remember to add the batch's flat delivery charge when comparing totals.",
    ].join("\n");
  }

  const top = [...open].sort((a, b) => b.stock - a.stock).slice(0, 3);
  return [
    "Here are three open harvests worth a look right now:",
    ...top.map(
      (batch) =>
        `• ${batch.title.en} — ${batch.district.en} · ৳${batch.price}/kg · ${batch.stock} kg available · harvest ${batch.date.en}`,
    ),
    "",
    "Ask me about a crop, a district, a budget or how pre-orders work, or browse all batches at /batches.",
  ].join("\n");
}

export default function AiGuideChat() {
  const reduceMotion = useReducedMotion();
  const apiBase = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Assalamu alaikum! I'm the KrishiHaat harvest guide. Ask me what is in season, compare open batches by district or budget, or learn how pre-ordering works.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "end" });
  }, [messages, loading, reduceMotion]);

  const ask = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || loading) return;

    const userMessage: ChatMessage = {
      id: nextId.current++,
      role: "user",
      content: question,
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      if (!apiBase) {
        await new Promise((resolve) => setTimeout(resolve, 850));
        setMessages((prev) => [
          ...prev,
          {
            id: nextId.current++,
            role: "assistant",
            content: buildDemoReply(question),
          },
        ]);
        return;
      }

      const response = await fetch(`${apiBase}/api/ai/harvest-guide`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });

      if (!response.ok) throw new Error(`Request failed with ${response.status}`);

      const data = (await response.json()) as {
        reply?: string;
        message?: string;
        data?: { reply?: string };
      };
      const reply = data.reply ?? data.data?.reply ?? data.message;

      if (!reply || typeof reply !== "string") {
        throw new Error("Empty AI response");
      }

      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: "assistant", content: reply },
      ]);
    } catch {
      // Fall back to the local harvest guide until the Gemini-backed API
      // endpoint is available.
      setMessages((prev) => [
        ...prev,
        {
          id: nextId.current++,
          role: "assistant",
          content: buildDemoReply(question),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void ask(input);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void ask(input);
    }
  };

  const resetChat = () => {
    if (loading) return;
    nextId.current = 2;
    setMessages([
      {
        id: 1,
        role: "assistant",
        content:
          "Fresh start! Ask me about seasonal crops, a district, your budget or how KrishiHaat pre-orders work.",
      },
    ]);
  };

  return (
    <>
      <section className="kh-field-bg kh-noise relative isolate overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-60" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 top-0 size-[28rem] rounded-full bg-lime-300/15 blur-[120px]"
        />
        <div className="kh-shell relative py-12 sm:py-16 lg:py-20">
          <div className="max-w-3xl">
            <motion.span
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 rounded-full border border-lime-300/20 bg-lime-300/10 px-3 py-1.5 text-[10.5px] font-black uppercase tracking-[0.16em] text-lime-200"
            >
              <Sparkles aria-hidden="true" className="size-3.5" />
              AI harvest guide
            </motion.span>
            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="kh-display mt-4 text-[clamp(2.4rem,5.6vw,4.3rem)] font-bold leading-[1.03]"
            >
              Ask the field. <span className="text-lime-300">Reserve with confidence.</span>
            </motion.h1>
            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16 }}
              className="mt-5 max-w-2xl text-sm leading-7 text-emerald-50/75 sm:text-[15px]"
            >
              Your KrishiHaat harvest assistant helps you discover open batches, compare
              prices and understand the pre-order journey. Answers are grounded in the
              harvests currently listed on the platform.
            </motion.p>
          </div>
        </div>
      </section>

      <section className="relative bg-[#f6f4ec] py-10 dark:bg-[#0b1410] sm:py-14">
        <div className="kh-shell grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="kh-card overflow-hidden rounded-[2rem]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[color:var(--kh-line)] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="relative flex size-10 items-center justify-center rounded-2xl bg-[#103c2c] text-lime-200 dark:bg-lime-300 dark:text-[#0c2b20]">
                  <Bot aria-hidden="true" className="size-5" />
                  <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-[color:var(--kh-card)] bg-lime-400" />
                </span>
                <div>
                  <h2 className="text-sm font-black text-[#12362b] dark:text-stone-100">
                    Harvest Assistant
                  </h2>
                  <p className="text-[10.5px] font-semibold text-stone-400 dark:text-stone-500">
                    {apiBase ? "Connected to KrishiHaat AI API" : "Preview mode · demo answers"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetChat}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-full border border-[color:var(--kh-line)] px-3 py-2 text-[10.5px] font-bold text-stone-500 transition hover:border-emerald-600/30 hover:text-emerald-800 disabled:opacity-50 dark:text-stone-400 dark:hover:text-lime-200"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                New chat
              </button>
            </div>

            <div
              className="flex max-h-[30rem] min-h-[20rem] flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-6"
              aria-live="polite"
              aria-label="Harvest assistant conversation"
            >
              <AnimatePresence initial={false}>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-2.5 ${
                      message.role === "user" ? "flex-row-reverse" : ""
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-xl ${
                        message.role === "assistant"
                          ? "bg-emerald-50 text-emerald-800 dark:bg-lime-300/12 dark:text-lime-300"
                          : "bg-[#103c2c] text-white dark:bg-lime-300 dark:text-[#0c2b20]"
                      }`}
                    >
                      {message.role === "assistant" ? (
                        <Leaf aria-hidden="true" className="size-3.5" />
                      ) : (
                        <User aria-hidden="true" className="size-3.5" />
                      )}
                    </span>
                    <div
                      className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-3 text-[13px] leading-6 ${
                        message.role === "user"
                          ? "rounded-tr-md bg-[#103c2c] text-white dark:bg-lime-300 dark:text-[#0c2b20]"
                          : message.isError
                            ? "rounded-tl-md border border-amber-300/50 bg-amber-50 text-amber-900 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100"
                            : "rounded-tl-md border border-[color:var(--kh-line)] bg-stone-50 text-stone-700 dark:bg-white/[0.04] dark:text-stone-200"
                      }`}
                    >
                      {message.content}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {loading && (
                <div className="flex gap-2.5">
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-lime-300/12 dark:text-lime-300">
                    <Leaf aria-hidden="true" className="size-3.5" />
                  </span>
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-[color:var(--kh-line)] bg-stone-50 px-4 py-3 dark:bg-white/[0.04]">
                    {[0, 1, 2].map((dot) => (
                      <motion.span
                        key={dot}
                        animate={reduceMotion ? undefined : { y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{
                          duration: 0.9,
                          repeat: Infinity,
                          delay: dot * 0.15,
                          ease: "easeInOut",
                        }}
                        className="size-1.5 rounded-full bg-emerald-600 dark:bg-lime-300"
                      />
                    ))}
                    <span className="sr-only">Assistant is thinking</span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="border-t border-[color:var(--kh-line)] px-4 py-4 sm:px-6">
              <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={loading}
                    onClick={() => void ask(suggestion)}
                    className="shrink-0 rounded-full border border-[color:var(--kh-line)] bg-white/70 px-3 py-1.5 text-[10.5px] font-bold text-stone-600 transition hover:border-emerald-600/30 hover:text-emerald-800 disabled:opacity-50 dark:bg-white/[0.03] dark:text-stone-300 dark:hover:text-lime-200"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmit} className="flex items-end gap-2">
                <label className="flex-1">
                  <span className="sr-only">Ask the harvest assistant</span>
                  <textarea
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={1}
                    maxLength={500}
                    placeholder="Ask about crops, districts, prices or pre-orders..."
                    className="max-h-32 min-h-12 w-full resize-none rounded-2xl border border-[color:var(--kh-line)] bg-stone-50/80 px-4 py-3.5 text-[13px] font-medium text-[color:var(--kh-ink)] outline-none transition placeholder:text-stone-400 focus:border-emerald-600/50 focus:ring-4 focus:ring-emerald-600/10 dark:bg-white/[0.04] dark:placeholder:text-stone-500 dark:focus:border-lime-300/40 dark:focus:ring-lime-300/10"
                  />
                </label>
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#103c2c] text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#18573f] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-lime-300 dark:text-[#0c2b20] dark:hover:bg-lime-200"
                >
                  {loading ? (
                    <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
                  ) : (
                    <Send aria-hidden="true" className="size-4.5" />
                  )}
                </button>
              </form>
              <p className="mt-2.5 flex items-center gap-1.5 text-[10px] font-medium text-stone-400 dark:text-stone-500">
                <ShieldCheck aria-hidden="true" className="size-3.5" />
                The Gemini API key stays on the Express server. The browser only talks to the KrishiHaat API.
              </p>
            </div>
          </motion.div>

          <div className="space-y-5">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.28 }}
              className="kh-card rounded-[1.75rem] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="kh-eyebrow">Grounded in real batches</p>
                  <h2 className="kh-display mt-2 text-xl font-bold text-[#12362b] dark:text-stone-100">
                    Open harvests right now
                  </h2>
                </div>
                <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
                  <Leaf aria-hidden="true" className="size-4.5" />
                </span>
              </div>

              <ul className="mt-5 space-y-3">
                {OPEN_BATCHES.slice(0, 3).map((batch) => (
                  <li key={batch.id}>
                    <Link
                      href={`/batches/${batch.id}`}
                      className="group flex items-center gap-3 rounded-2xl border border-[color:var(--kh-line)] p-2.5 transition hover:border-emerald-600/30 hover:bg-emerald-50/50 dark:hover:border-lime-300/25 dark:hover:bg-white/[0.03]"
                    >
                      <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-stone-200 dark:bg-white/10">
                        <Image
                          src={batch.image}
                          alt=""
                          fill
                          sizes="56px"
                          className="object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <strong className="block truncate text-xs font-black text-[#12362b] dark:text-stone-100">
                          {batch.title.en}
                        </strong>
                        <span className="mt-1 flex items-center gap-1.5 text-[10.5px] font-semibold text-stone-500 dark:text-stone-400">
                          <MapPin aria-hidden="true" className="size-3 text-emerald-700 dark:text-lime-300" />
                          {batch.district.en} · {batch.stock} kg
                        </span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className="block text-xs font-black text-emerald-800 dark:text-lime-300">
                          ৳{batch.price}
                        </span>
                        <span className="block text-[9.5px] font-semibold text-stone-400">/kg</span>
                      </span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-4 shrink-0 text-stone-300 transition group-hover:text-emerald-700 dark:group-hover:text-lime-300"
                      />
                    </Link>
                  </li>
                ))}
              </ul>

              <Link
                href="/batches"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[color:var(--kh-line)] py-3 text-xs font-bold text-emerald-800 transition hover:bg-emerald-50 dark:text-lime-200 dark:hover:bg-white/5"
              >
                Explore all harvests
                <ArrowUpRight aria-hidden="true" className="size-3.5" />
              </Link>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.36 }}
              className="relative overflow-hidden rounded-[1.75rem] bg-[#0c2b20] p-5 text-white sm:p-6 dark:bg-[#102c21]"
            >
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-45" />
              <div className="relative">
                <p className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.14em] text-lime-200">
                  <Sparkles aria-hidden="true" className="size-3.5" />
                  What can I ask?
                </p>
                <ul className="mt-4 space-y-3 text-xs leading-5.5 text-emerald-50/80">
                  {[
                    "Find seasonal crops and open batches that fit your budget.",
                    "Compare districts, harvest dates and price per kg.",
                    "Understand minimum orders, delivery charges and secure payment.",
                    "Learn how farmer groups become verified operators.",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span className="mt-1 flex size-4 shrink-0 items-center justify-center rounded-full bg-lime-300/15 text-lime-300">
                        <Leaf aria-hidden="true" className="size-2.5" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </>
  );
}
