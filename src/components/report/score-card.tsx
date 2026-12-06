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

/** A category that couldn't be scored reads "Not scored", in grey, with no bar. */
function scoreStatus(score: number | null) {
  if (score === null) return { label: "Not scored", className: "text-muted" };
  const status = statusFor(score);
  return {
    label: status.label,
    className: STATUS_TEXT_CLASS[status.level],
    color: STATUS_COLOR_VAR[status.level],
  };
}

/**
 * One category score with its word (never colour alone) and its source.
 * On phones the word sits beside the score; from the `sm` breakpoint it moves under the bar.
 * Five in a row from `lg` leaves cards narrow until `xl`, so padding and score size step down there.
 */
export function ScoreCard({ category, delay }: ScoreCardProps) {
  const { score, note } = category;
  const status = scoreStatus(score);
  const statusClass = `text-sm font-semibold ${status.className}`;

  return (
    <li
      className="flex animate-rise break-inside-avoid flex-col gap-2 rounded-2xl border border-line bg-white px-4 py-3.5 sm:p-5 lg:p-4 xl:p-5"
      style={delayStyle(delay)}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-semibold">{category.name}</span>
        <span className="flex items-baseline gap-2">
          <span className={`${statusClass} sm:hidden`}>{status.label}</span>
          <span className="font-display text-xl font-bold sm:text-3xl lg:text-2xl xl:text-3xl">
            <span className="sr-only">Score: </span>
            {score ?? (
              <>
                <span aria-hidden="true">–</span>
                <span className="sr-only">not scored</span>
              </>
            )}
          </span>
        </span>
      </div>
      <div
        aria-hidden="true"
        className="hidden h-1.5 rounded-full bg-line sm:block"
      >
        {score !== null && (
          <div
            className="h-1.5 animate-grow rounded-full"
            style={{
              width: `${score}%`,
              background: status.color,
              ...delayStyle(delay + BAR_LAG_S),
            }}
          />
        )}
      </div>
      <span className={`${statusClass} hidden sm:block`}>{status.label}</span>
      <span className="text-xs text-muted">
        {SOURCE_LABELS[category.source]}
      </span>
      {note && (
        <span className="text-xs leading-normal text-muted">{note}</span>
      )}
    </li>
  );
}
