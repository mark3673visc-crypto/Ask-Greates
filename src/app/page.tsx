import FigureCard from "@/components/FigureCard";
import { FIGURES } from "@/lib/figures";

export default function Home() {
  return (
    <div>
      <div className="py-6 text-center sm:py-10">
        <h1 className="font-serif text-4xl font-bold tracking-tight text-stone-900 sm:text-5xl">
          Ask the Conquerors
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-base text-stone-700 sm:text-lg">
          Ask history&apos;s greatest commanders anything — and see the real source for every
          answer.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {FIGURES.map((figure) => (
          <FigureCard key={figure.id} figure={figure} />
        ))}
      </div>

      <p className="mt-8 text-center text-sm text-stone-600">
        Every answer is built from passages in real public-domain books. Click{" "}
        <span className="font-semibold">Show proof</span> under an answer to read them.
      </p>
    </div>
  );
}
