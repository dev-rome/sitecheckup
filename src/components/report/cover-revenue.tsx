import { ChevronDownIcon } from "@/components/ui/icons";
import { formatMoney, formatPercent } from "@/lib/format";
import { delayStyle } from "@/lib/motion";
import type { RevenueEstimate } from "@/lib/report";
import {
  RANGE_SPREAD,
  estimatedMonthlyLoss,
  lostCustomersOneIn,
  possibleMonthlyWork,
} from "@/lib/revenue";

/** The lost-revenue range on the navy cover, with its working one click away. */
export function CoverRevenue({ revenue }: { revenue: RevenueEstimate }) {
  const {
    low,
    high,
    visitorsPerMonth,
    conversionRate,
    averageJobValue,
    lostShare,
  } = revenue;

  return (
    <section
      aria-labelledby="revenue-title"
      className="flex animate-rise flex-col gap-2.5 rounded-3xl border border-line-on-ink bg-white/5 p-5 sm:p-7 lg:col-span-5"
      style={delayStyle(0.2)}
    >
      <h2 id="revenue-title" className="text-sm font-semibold text-bad-on-ink">
        Estimated lost revenue
      </h2>
      <p className="font-display text-3xl leading-tight font-bold sm:text-4xl">
        <span className="whitespace-nowrap">
          {formatMoney(low)}–{formatMoney(high)}
        </span>{" "}
        <span className="text-base font-medium whitespace-nowrap text-line-strong sm:text-lg">
          / month
        </span>
      </p>
      <p className="leading-normal text-line-strong">
        About 1 in {lostCustomersOneIn(lostShare)} people who’d likely hire you
        leave before getting in touch.
      </p>
      <details className="group text-sm text-line-strong">
        <summary className="summary-reset flex min-h-11 cursor-pointer items-center gap-1.5 font-semibold text-trust-on-ink">
          How we worked this out
          <ChevronDownIcon
            size={18}
            className="transition-transform duration-200 group-open:rotate-180"
          />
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
    </section>
  );
}
