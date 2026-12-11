"use client";

import { useEffect, useRef, useState } from "react";
import AnswerBubble from "./AnswerBubble";
import type { AskError, AskResponse } from "@/lib/types";

interface Exchange {
  id: number;
  question: string;
  status: "loading" | "done" | "error";
  response?: AskResponse;
  error?: string;
}

interface Props {
  figureId: string;
  shortName: string;
  examples: string[];
  writtenByOthers: boolean;
}

export default function ChatBox({ figureId, shortName, examples, writtenByOthers }: Props) {
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [input, setInput] = useState("");
  const nextId = useRef(1);
  const bottomRef = useRef<HTMLDivElement>(null);

  const busy = exchanges.some((e) => e.status === "loading");

  useEffect(() => {
    if (exchanges.length) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [exchanges]);

  async function ask(raw: string) {
    const question = raw.trim();
    if (!question || busy) return;

    const id = nextId.current++;
    setExchanges((prev) => [...prev, { id, question, status: "loading" }]);
    setInput("");

    const update = (patch: Partial<Exchange>) =>
      setExchanges((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ figure: figureId, question }),
      });
      const data: AskResponse | AskError | null = await res.json().catch(() => null);

      if (res.ok && data && "answer" in data) {
        update({ status: "done", response: data });
      } else {
        const message =
          data && "error" in data
            ? data.error
            : res.status === 429
              ? "Too many questions right now, try again in a minute."
              : "Something went wrong. Please try again.";
        update({ status: "error", error: message });
      }
    } catch {
      update({ status: "error", error: "Could not reach the server. Check your connection and try again." });
    }
  }

  return (
    <section className="mt-6">
      <div className="space-y-5" aria-live="polite">
        {exchanges.map((e) => (
          <div key={e.id} className="space-y-3">
            <div className="flex justify-end">
              <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-amber-800 px-4 py-2.5 text-sm text-amber-50 sm:text-base">
                {e.question}
              </p>
            </div>

            {e.status === "loading" && (
              <p className="inline-block animate-pulse rounded-2xl rounded-bl-sm border border-stone-300 bg-white/70 px-4 py-2.5 text-sm italic text-stone-600">
                {shortName} is thinking…
              </p>
            )}

            {e.status === "error" && (
              <p
                role="alert"
                className="rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-900"
              >
                {e.error}
              </p>
            )}

            {e.status === "done" && e.response && (
              <AnswerBubble
                shortName={shortName}
                response={e.response}
                writtenByOthers={writtenByOthers}
              />
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form
        className={`flex flex-col gap-2 sm:flex-row ${exchanges.length ? "mt-6" : ""}`}
        onSubmit={(event) => {
          event.preventDefault();
          ask(input);
        }}
      >
        <label htmlFor="question" className="sr-only">
          Your question for {shortName}
        </label>
        <input
          id="question"
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={500}
          placeholder={`Ask ${shortName} a question…`}
          autoComplete="off"
          className="min-w-0 flex-1 rounded-xl border border-stone-400 bg-white px-4 py-3 text-base text-stone-900 placeholder:text-stone-400 focus:border-amber-700 focus:outline-2 focus:outline-amber-700/40"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          className="rounded-xl bg-stone-900 px-6 py-3 text-base font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Ask
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {examples.map((example) => (
          <button
            key={example}
            type="button"
            disabled={busy}
            onClick={() => ask(example)}
            className="rounded-full border border-amber-700/40 bg-amber-50 px-3 py-1.5 text-sm text-amber-900 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {example}
          </button>
        ))}
      </div>
    </section>
  );
}
