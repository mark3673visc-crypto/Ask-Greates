import { stem } from "@/lib/bm25";
import type { Passage } from "@/lib/types";

interface Props {
  passages: Passage[];
  terms: string[];
  writtenByOthers: boolean;
}

/** Highlight every word whose stem is one of the search words. */
function highlight(text: string, terms: Set<string>) {
  return text.split(/([A-Za-z0-9À-ÿ]+)/g).map((part, i) =>
    i % 2 === 1 && terms.has(stem(part)) ? (
      <mark key={i} className="rounded bg-amber-200 px-0.5 text-inherit">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export default function ProofPanel({ passages, terms, writtenByOthers }: Props) {
  const termSet = new Set(terms);

  return (
    <div className="mt-3 space-y-3">
      <p className="text-xs text-stone-600">
        These are the passages the answer was built from, found by keyword search. Search words
        are <mark className="rounded bg-amber-200 px-0.5">highlighted</mark>.
      </p>
      <ol className="space-y-3">
        {passages.map((passage, i) => (
          <li
            key={passage.id}
            className="rounded-xl border border-stone-300 bg-stone-50 p-3 sm:p-4"
          >
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-bold text-amber-900">
                [{i + 1}]
              </span>
              <span className="text-sm font-semibold text-stone-900">
                {writtenByOthers ? `According to ${passage.author}` : passage.author},{" "}
                <em>{passage.book}</em>
              </span>
              {passage.section && (
                <span className="text-sm text-stone-600">· {passage.section}</span>
              )}
              <span className="ml-auto text-xs text-stone-500">match score {passage.score}</span>
            </div>
            <p className="mt-2 font-serif text-sm leading-relaxed text-stone-800">
              {highlight(passage.text, termSet)}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
