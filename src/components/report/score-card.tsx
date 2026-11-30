import { SOURCE_LABELS } from "@/lib/constants/labels";
import {
  STATUS_COLOR_VAR,
  STATUS_TEXT_CLASS,
} from "@/lib/constants/status-styles";
import type { Category } from "@/lib/report";
import { statusFor } from "@/lib/status";
import { delayStyle } from "@/lib/motion";

/** The bar starts filling just after its card has risen in. */
const BAR_LAG_S = 0.15;

interface ScoreCardProps {
  category: Category;
  /** Rise-in delay in seconds, for the stagger. */
  delay: number;
}

/**
 * One category score with its word (never colour alone) and its source.
 * On phones the word sits beside the score; from the `sm` breakpoint it moves under the bar.
 * Five in a row from `lg` leaves cards narrow until `xl`, so padding and score size step down there.
 */
export function ScoreCard({ category, delay }: ScoreCardProps) {
  const status = statusFor(category.score);
  const statusClass = `text-sm font-semibold ${STATUS_TEXT_CLASS[status.level]}`;

  return (
    <li
      className="flex animate-rise flex-col gap-2 rounded-2xl border border-line bg-white px-4 py-3.5 sm:p-5 lg:p-4 xl:p-5"
      style={delayStyle(delay)}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold">{category.name}</span>
        <span className="flex items-baseline gap-2">
          <span className={`${statusClass} sm:hidden`}>{status.label}</span>
          <span className="font-display text-xl font-bold sm:text-3xl lg:text-2xl xl:text-3xl">
            <span className="sr-only">Score: </span>
            {category.score}
          </span>
        </span>
      </div>
      <div
        aria-hidden="true"
        className="hidden h-1.5 rounded-full bg-line sm:block"
      >
        <div
          className="h-1.5 animate-grow rounded-full"
          style={{
            width: `${category.score}%`,
            background: STATUS_COLOR_VAR[status.level],
            ...delayStyle(delay + BAR_LAG_S),
          }}
        />
      </div>
      <span className={`${statusClass} hidden sm:block`}>{status.label}</span>
      <span className="text-xs text-muted">
        {SOURCE_LABELS[category.source]}
      </span>
    </li>
  );
}
