import { formatMoney } from "@/lib/format";
import { useSettledValue } from "@/lib/hooks/use-settled-value";
import { delayStyle } from "@/lib/motion";

/** Wait for a drag to stop before announcing, so screen readers aren't flooded. */
const ANNOUNCE_AFTER_MS = 700;
const LOAD_DELAY_S = 2.8;

interface EstimateTotalProps {
  who: string;
  amount: number;
  /** Total edits so far: 0 plays the load roll, more replays a quick pop. */
  changes: number;
}

/** The navy foot of the receipt: "about $1,890/mo", digits rolling in. */
export function EstimateTotal({ who, amount, changes }: EstimateTotalProps) {
  const text = formatMoney(amount);
  const announced = useSettledValue(text, ANNOUNCE_AFTER_MS);
  const digitDelay = (i: number) =>
    changes > 0 ? i * 0.03 : LOAD_DELAY_S + i * 0.06;

  return (
    <div
      className="flex animate-slide-in flex-col gap-3 bg-ink px-5 py-6 text-white sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:px-8 lg:flex-col lg:items-start lg:gap-3"
      style={delayStyle(2.6)}
    >
      <p className="flex flex-col gap-1">
        <span className="font-semibold">Could be costing {who}</span>
        <span className="text-sm text-trust-line">
          Your report shows it as a range, because every business is different
        </span>
      </p>
      <p className="flex-none font-display text-5xl leading-tight font-bold tracking-tight sm:text-6xl">
        <span className="text-xl font-medium text-trust-line">about </span>
        <span aria-hidden="true" className="inline-flex overflow-hidden">
          <span
            key={changes}
            className={
              changes > 0 ? "inline-flex animate-total-pop" : "inline-flex"
            }
          >
            {[...text].map((ch, i) => (
              <span
                key={i}
                className="inline-block animate-roll"
                style={delayStyle(digitDelay(i))}
              >
                {ch}
              </span>
            ))}
          </span>
        </span>
        <span className="sr-only" aria-live="polite">
          {announced} a month
        </span>
        <span
          aria-hidden="true"
          className="text-lg font-medium text-trust-line"
        >
          /mo
        </span>
      </p>
    </div>
  );
}
