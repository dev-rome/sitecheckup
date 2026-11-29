import { ScoreCard } from "@/components/report/score-card";
import type { Category } from "@/lib/report";

const FIRST_CARD_S = 0.24;
const CARD_STAGGER_S = 0.08;

/** The five category scores: one column of rows on phones, a grid of cards from the `sm` breakpoint. */
export function ScoreGrid({ categories }: { categories: Category[] }) {
  return (
    <section aria-labelledby="scores" className="flex flex-col gap-3.5">
      <h2 id="scores" className="font-display text-lg font-bold sm:text-2xl">
        Scores by category
      </h2>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-5">
        {categories.map((category, i) => (
          <ScoreCard
            key={category.id}
            category={category}
            delay={FIRST_CARD_S + i * CARD_STAGGER_S}
          />
        ))}
      </ul>
    </section>
  );
}
