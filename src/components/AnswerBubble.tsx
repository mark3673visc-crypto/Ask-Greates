"use client";

import { useId, useState } from "react";
import ProofPanel from "./ProofPanel";
import type { AskResponse } from "@/lib/types";

interface Props {
  shortName: string;
  response: AskResponse;
  writtenByOthers: boolean;
}

/** Turn "[2]" style citations in the answer into small badges. */
function renderAnswer(answer: string, passageCount: number) {
  return answer.split(/(\[\d+\])/g).map((part, i) => {
    const match = part.match(/^\[(\d+)\]$/);
    if (match && Number(match[1]) >= 1 && Number(match[1]) <= passageCount) {
      return (
        <sup
          key={i}
          className="mx-0.5 rounded bg-amber-100 px-1 py-0.5 text-[0.7em] font-semibold text-amber-900"
        >
          {match[1]}
        </sup>
      );
    }
    return part;
  });
}

export default function AnswerBubble({ shortName, response, writtenByOthers }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="max-w-full sm:max-w-[92%]">
      <div className="rounded-2xl rounded-bl-sm border border-stone-300 bg-white/80 px-4 py-3 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          {shortName} <span className="font-normal normal-case">(AI recreation)</span>
        </p>
        <p className="mt-1 whitespace-pre-wrap font-serif text-base leading-relaxed text-stone-900">
          {renderAnswer(response.answer, response.passages.length)}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="mt-2 rounded-lg border border-stone-400 bg-white px-3 py-1.5 text-sm font-medium text-stone-800 transition hover:border-amber-700 hover:text-amber-900"
      >
        {open ? "Hide proof" : `Show proof (${response.passages.length} passages)`}
      </button>

      {open && (
        <div id={panelId}>
          <ProofPanel
            passages={response.passages}
            terms={response.terms}
            writtenByOthers={writtenByOthers}
          />
        </div>
      )}
    </div>
  );
}
