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
  LogIn,
  MapPin,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { useLocale } from "next-intl";
import { ApiError, apiFetch } from "@/lib/api";
import { ApiAuthError, fetchApiToken } from "@/lib/api-auth";
import { authClient } from "@/lib/auth-client";
import { fetchBatches } from "@/lib/batches";
import type { Batch } from "@/types/batch";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  isError?: boolean;
}

const INITIAL_MESSAGE =
  "Assalamu alaikum! I'm the KrishiHaat harvest guide. Ask me what is in season, compare open batches by district or budget, or learn how pre-ordering works.";

const RESET_MESSAGE =
  "Fresh start! Ask me about seasonal crops, a district, your budget or how KrishiHaat pre-orders work.";

const SUGGESTIONS = [
  "What is fresh for pre-order this week?",
  "Suggest a low-budget vegetable harvest.",
  "Which batches come from Rajshahi or Bogura?",
  "How does pre-order and payment work?",
];

function getAssistantErrorMessage(error: unknown): string {
  if (error instanceof ApiAuthError) {
    return error.message;
  }

  if (error instanceof ApiError) {
    if (error.status === 400) {
      return error.message;
    }

    if (error.status === 401) {
      return "Your session has expired. Please log in again.";
    }

    if (error.status === 403) {
      return "Only buyer accounts can use the Harvest Assistant.";
    }

    if (error.status === 429) {
      return "The assistant is busy right now. Please try again shortly.";
    }

    if (error.status === 502 || error.status === 503) {
      return (
        error.message ||
        "The assistant is unavailable right now. Please try again shortly."
      );
    }

    return error.message || "Something went wrong. Please try again.";
  }

  return "Unable to reach the Harvest Assistant. Please check your connection and try again.";
}

export default function AiGuideChat() {
  const reduceMotion = useReducedMotion();
  const locale = useLocale() === "bn" ? "bn" : "en";
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const canUseAssistant = session?.user.role === "user";

  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, role: "assistant", content: INITIAL_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [openBatches, setOpenBatches] = useState<Batch[]>([]);
  const [batchesLoading, setBatchesLoading] = useState(true);
  const [batchesError, setBatchesError] = useState(false);
  const [batchesReloadKey, setBatchesReloadKey] = useState(0);
  const bottomRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(2);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, loading, reduceMotion]);

  useEffect(() => {
    const controller = new AbortController();

    const loadOpenBatches = async () => {
      try {
        const { batches } = await fetchBatches({ limit: 6 }, controller.signal);
        if (controller.signal.aborted) return;

        setOpenBatches(
          batches.filter((batch) => batch.stock > 0).slice(0, 3),
        );
        setBatchesError(false);
      } catch (error) {
        if (controller.signal.aborted) return;

        console.error("Failed to load open harvests for the AI page", error);
        setBatchesError(true);
      } finally {
        if (!controller.signal.aborted) {
          setBatchesLoading(false);
        }
      }
    };

    void loadOpenBatches();

    return () => controller.abort();
  }, [batchesReloadKey]);

  const ask = async (rawQuestion: string) => {
    const question = rawQuestion.trim();
    if (!question || loading || !canUseAssistant) return;

    const userMessage: ChatMessage = {
      id: nextId.current++,
      role: "user",
      content: question,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const token = await fetchApiToken();
      const data = await apiFetch<{ success: boolean; reply: string }>(
        "/api/ai/harvest-assistant",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ message: question }),
        },
      );

      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("The assistant returned an empty reply.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: nextId.current++,
          role: "assistant",
          content: data.reply.trim(),
        },
      ]);
    } catch (error) {
      console.error("Harvest assistant request failed", error);

      setMessages((prev) => [
        ...prev,
        {
          id: nextId.current++,
          role: "assistant",
          content: getAssistantErrorMessage(error),
          isError: true,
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
    if (loading || !canUseAssistant) return;

    nextId.current = 2;
    setMessages([{ id: 1, role: "assistant", content: RESET_MESSAGE }]);
  };

  const retryOpenBatches = () => {
    setBatchesLoading(true);
    setBatchesError(false);
    setBatchesReloadKey((key) => key + 1);
  };

  const assistantStatus = sessionPending
    ? "Checking your session"
    : !session?.user
      ? "Sign in to start"
      : session.user.role !== "user"
        ? "Buyer accounts only"
        : "Grounded in live KrishiHaat batches";

  return (
    <>
      <section className="kh-field-bg kh-noise relative isolate overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 kh-grid-lines opacity-60" />
        <div
          aria-hidden="true"
          className="kh-glow pointer-events-none absolute -right-16 top-0 size-[28rem] rounded-full text-lime-300/15"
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
                  <span
                    className={`absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-[color:var(--kh-card)] ${
                      canUseAssistant ? "bg-lime-400" : "bg-amber-400"
                    }`}
                  />
                </span>
                <div>
                  <h2 className="text-sm font-black text-[#12362b] dark:text-stone-100">
                    Harvest Assistant
                  </h2>
                  <p className="text-[10.5px] font-semibold text-stone-400 dark:text-stone-500">
                    {assistantStatus}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetChat}
                disabled={loading || !canUseAssistant}
                className="cursor-pointer disabled:cursor-not-allowed inline-flex items-center gap-1.5 rounded-full border border-[color:var(--kh-line)] px-3 py-2 text-[10.5px] font-bold text-stone-500 transition hover:border-emerald-600/30 hover:text-emerald-800 disabled:opacity-50 dark:text-stone-400 dark:hover:text-lime-200"
              >
                <RotateCcw aria-hidden="true" className="size-3.5" />
                New chat
              </button>
            </div>

            {sessionPending ? (
              <div className="flex min-h-[24rem] flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                <LoaderCircle
                  aria-hidden="true"
                  className="size-6 animate-spin text-emerald-700 dark:text-lime-300"
                />
                <p className="text-sm font-semibold text-stone-600 dark:text-stone-300">
                  Checking your session...
                </p>
              </div>
            ) : !session?.user ? (
              <div className="flex min-h-[24rem] flex-col items-center justify-center px-6 py-12 text-center">
                <span className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800 dark:bg-lime-300/10 dark:text-lime-300">
                  <LogIn aria-hidden="true" className="size-7" />
                </span>
                <h3 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-100">
                  Log in to ask the harvest assistant
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-stone-500 dark:text-stone-400">
                  The assistant is available to buyer accounts, so answers stay grounded in
                  your KrishiHaat pre-order journey.
                </p>
                <div className="mt-6 flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                  <Link href="/login?next=/ai" className="kh-btn-primary">
                    Log in
                  </Link>
                  <Link href="/register" className="kh-btn-secondary">
                    Create a buyer account
                  </Link>
                </div>
              </div>
            ) : session.user.role !== "user" ? (
              <div className="flex min-h-[24rem] flex-col items-center justify-center px-6 py-12 text-center">
                <span className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-300/10 dark:text-amber-200">
                  <ShieldCheck aria-hidden="true" className="size-7" />
                </span>
                <h3 className="kh-display text-2xl font-bold text-[#12362b] dark:text-stone-100">
                  Buyer accounts only
                </h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-stone-500 dark:text-stone-400">
                  You are signed in as{" "}
                  {session.user.role === "admin" ? "an administrator" : "an operator"}. The
                  Harvest Assistant is reserved for buyer accounts.
                </p>
                <Link href="/batches" className="kh-btn-primary mt-6">
                  Browse harvests
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            ) : (
              <>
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
                        className="cursor-pointer disabled:cursor-not-allowed shrink-0 rounded-full border border-[color:var(--kh-line)] bg-white/70 px-3 py-1.5 text-[10.5px] font-bold text-stone-600 transition hover:border-emerald-600/30 hover:text-emerald-800 disabled:opacity-50 dark:bg-white/[0.03] dark:text-stone-300 dark:hover:text-lime-200"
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
                      className="cursor-pointer flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#103c2c] text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#18573f] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-lime-300 dark:text-[#0c2b20] dark:hover:bg-lime-200"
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
              </>
            )}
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

              <ul className="mt-5 space-y-3" aria-busy={batchesLoading}>
                {batchesLoading ? (
                  Array.from({ length: 3 }).map((_, index) => (
                    <li
                      key={index}
                      className="flex items-center gap-3 rounded-2xl border border-[color:var(--kh-line)] p-2.5"
                    >
                      <span className="size-14 shrink-0 animate-pulse rounded-xl bg-stone-200/70 dark:bg-white/10" />
                      <span className="min-w-0 flex-1 space-y-2">
                        <span className="block h-3 w-3/4 animate-pulse rounded-full bg-stone-200/70 dark:bg-white/10" />
                        <span className="block h-2.5 w-1/2 animate-pulse rounded-full bg-stone-200/60 dark:bg-white/[0.06]" />
                      </span>
                    </li>
                  ))
                ) : batchesError ? (
                  <li className="rounded-2xl border border-amber-300/50 bg-amber-50 px-4 py-5 text-center text-xs leading-5 text-amber-900 dark:border-amber-300/20 dark:bg-amber-300/10 dark:text-amber-100">
                    <p>Could not load open harvests right now.</p>
                    <button
                      type="button"
                      onClick={retryOpenBatches}
                      className="cursor-pointer mt-3 inline-flex items-center gap-1.5 font-bold text-emerald-800 dark:text-lime-200"
                    >
                      <RotateCcw aria-hidden="true" className="size-3.5" />
                      Try again
                    </button>
                  </li>
                ) : openBatches.length === 0 ? (
                  <li className="rounded-2xl border border-[color:var(--kh-line)] px-4 py-6 text-center text-xs leading-5 text-stone-500 dark:text-stone-400">
                    No open harvests with stock right now. New batches are added regularly.
                  </li>
                ) : (
                  openBatches.map((batch) => (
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
                            {batch.title[locale]}
                          </strong>
                          <span className="mt-1 flex items-center gap-1.5 text-[10.5px] font-semibold text-stone-500 dark:text-stone-400">
                            <MapPin
                              aria-hidden="true"
                              className="size-3 text-emerald-700 dark:text-lime-300"
                            />
                            {batch.district[locale]} · {batch.stock} kg
                          </span>
                        </span>
                        <span className="shrink-0 text-right">
                          <span className="block text-xs font-black text-emerald-800 dark:text-lime-300">
                            ৳{batch.price}
                          </span>
                          <span className="block text-[9.5px] font-semibold text-stone-400">
                            /kg
                          </span>
                        </span>
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-4 shrink-0 text-stone-300 transition group-hover:text-emerald-700 dark:group-hover:text-lime-300"
                        />
                      </Link>
                    </li>
                  ))
                )}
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
