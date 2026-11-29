import { formatMoney, formatPercent } from "@/lib/format";
import type { RevenueEstimate } from "@/lib/report";
import {
  RANGE_SPREAD,
  estimatedMonthlyLoss,
  lostCustomersOneIn,
  possibleMonthlyWork,
} from "@/lib/revenue";
import { delayStyle } from "@/lib/motion";

/** The lost-revenue range, with its assumptions one click away (brief: honest numbers). */
export function RevenueCard({ revenue }: { revenue: RevenueEstimate }) {
  const {
    low,
    high,
    visitorsPerMonth,
    conversionRate,
    averageJobValue,
    lostShare,
  } = revenue;

  return (
    <div
      className="flex animate-rise flex-col gap-2.5 rounded-2xl border border-t-4 border-line border-t-bad bg-white p-5 sm:p-7"
      style={delayStyle(0.16)}
    >
      <h2 className="text-sm font-semibold text-bad">Estimated lost revenue</h2>
      <p className="font-display text-3xl leading-tight font-bold sm:text-4xl">
        {formatMoney(low)}–{formatMoney(high)}
        <span className="text-base font-medium text-muted sm:text-xl">
          {" "}
          / month
        </span>
      </p>
      <p className="text-base leading-normal text-ink-soft">
        About 1 in {lostCustomersOneIn(lostShare)} people who’d likely hire you
        leave before getting in touch.
      </p>
      <details className="text-sm text-ink-soft">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-trust">
          How we worked this out
        </summary>
        <p className="leading-relaxed">
          {visitorsPerMonth.toLocaleString("en-US")} visitors a month ×{" "}
          {formatPercent(conversionRate)} who’d normally get in touch ×{" "}
          {formatMoney(averageJobValue)} average job ={" "}
          {formatMoney(possibleMonthlyWork(revenue))} of possible work. The
          problems below lose an estimated {formatPercent(lostShare)} of it:
          about {formatMoney(estimatedMonthlyLoss(revenue))} a month. We show{" "}
          {formatPercent(RANGE_SPREAD)} either side of that, because every
          business is different.
        </p>
      </details>
    </div>
  );
}
