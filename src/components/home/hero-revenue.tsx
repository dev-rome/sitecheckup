import { formatMoney } from "@/lib/format";
import type { RevenueEstimate } from "@/lib/report";

/** The lost-revenue panel inside the hero card; rises in, then underlines itself. */
export function HeroRevenue({
  low,
  high,
}: Pick<RevenueEstimate, "low" | "high">) {
  return (
    <div
      className="animate-rise rounded-2xl bg-bad-bg p-4"
      style={{ animationDelay: "1.7s" }}
    >
      <p className="text-sm font-semibold text-bad">Estimated lost revenue</p>
      <p className="font-display text-3xl font-bold">
        <span className="whitespace-nowrap">
          {formatMoney(low)}–{formatMoney(high)}
        </span>{" "}
        <span className="text-base font-medium whitespace-nowrap text-muted">
          / month
        </span>
      </p>
      <span
        aria-hidden="true"
        className="mt-2 block h-1 w-2/3 animate-grow rounded-full bg-bad"
        style={{ animationDelay: "1.85s" }}
      />
    </div>
  );
}
