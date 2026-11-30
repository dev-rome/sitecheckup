import { ReportHeading } from "@/components/report/report-heading";
import { ScoreCard } from "@/components/report/score-card";
import { InView } from "@/components/ui/in-view";
import type { Category } from "@/lib/report";

const FIRST_CARD_S = 0.1;
const CARD_STAGGER_S = 0.07;

/**
 * The five category scores: rows on phones, cards from `sm`, one row of five
 * from `lg`. Cards rise in one after another once the section is in view.
 */
export function ScoreGrid({ categories }: { categories: Category[] }) {
  return (
    <section aria-labelledby="scores">
      <InView className="flex flex-col gap-4">
        <ReportHeading id="scores">Scores by category</ReportHeading>
        <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {categories.map((category, i) => (
            <ScoreCard
              key={category.id}
              category={category}
              delay={FIRST_CARD_S + i * CARD_STAGGER_S}
            />
          ))}
        </ul>
      </InView>
    </section>
  );
}
