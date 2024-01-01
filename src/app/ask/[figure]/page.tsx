import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ChatBox from "@/components/ChatBox";
import { FIGURES, getFigure } from "@/lib/figures";

export function generateStaticParams() {
  return FIGURES.map((figure) => ({ figure: figure.id }));
}

export async function generateMetadata(props: PageProps<"/ask/[figure]">): Promise<Metadata> {
  const { figure: id } = await props.params;
  const figure = getFigure(id);
  return { title: figure ? `Ask ${figure.name} — Ask the Conquerors` : "Ask the Conquerors" };
}

export default async function AskPage(props: PageProps<"/ask/[figure]">) {
  const { figure: id } = await props.params;
  const figure = getFigure(id);
  if (!figure) notFound();

  return (
    <div>
      <Link href="/" className="text-sm text-amber-800 hover:underline">
        ← All commanders
      </Link>

      <div className="mt-4 flex items-center gap-4">
        <span
          aria-hidden
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-amber-100 text-3xl"
        >
          {figure.emoji}
        </span>
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            {figure.name}
          </h1>
          <p className="text-sm text-stone-600">
            {figure.years} · {figure.description}
          </p>
        </div>
      </div>

      <p className="mt-4 text-sm text-stone-600">
        Sources:{" "}
        {figure.sources.map((s, i) => (
          <span key={s.file}>
            {i > 0 && "; "}
            {s.author}, <em>{s.title}</em>
          </span>
        ))}
        .
      </p>

      <ChatBox
        figureId={figure.id}
        shortName={figure.shortName}
        examples={figure.examples}
        writtenByOthers={figure.writtenByOthers}
      />
    </div>
  );
}
