import Link from "next/link";
import type { Figure } from "@/lib/figures";

export default function FigureCard({ figure }: { figure: Figure }) {
  return (
    <Link
      href={`/ask/${figure.id}`}
      className="group flex flex-col rounded-2xl border border-stone-300 bg-white/70 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-700 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
    >
      <span
        aria-hidden
        className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-3xl"
      >
        {figure.emoji}
      </span>
      <h2 className="mt-4 font-serif text-xl font-bold text-stone-900">{figure.name}</h2>
      <p className="text-sm text-stone-500">{figure.years}</p>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-700">{figure.description}</p>
      <span className="mt-4 text-sm font-semibold text-amber-800 group-hover:underline">
        Ask {figure.shortName} →
      </span>
    </Link>
  );
}
