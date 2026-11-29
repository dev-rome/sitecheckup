import type { CSSProperties } from "react";
import { sampleReport } from "@/data/sample-report";
import { STATUS_COLOR_VAR } from "@/lib/constants/status-styles";
import { formatMoney } from "@/lib/format";
import { gradeFor } from "@/lib/grade";
import { statusFor } from "@/lib/status";

/** Fix bars, longest first: they stand in for "the three fixes that matter most". */
const BARS = ["w-11/12 bg-ink", "w-3/4 bg-ink/60", "w-7/12 bg-ink/35"];
const BAR_STAGGER_S = 0.1;

/** Step 3 illustration: a small grade ring fills, the monthly loss rises, fix bars grow. */
export function StepReport({ start }: { start: number }) {
  const { score, revenue } = sampleReport;
  const ringStyle = {
    "--ring": score,
    "--ring-color": STATUS_COLOR_VAR[statusFor(score).level],
    "--ring-delay": `${start + 0.15}s`,
  } as CSSProperties;

  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-line bg-white p-3.5 shadow-lg shadow-ink/5">
      <div className="flex items-center gap-3">
        <div
          className="grade-ring flex size-14 flex-none items-center justify-center rounded-full"
          style={ringStyle}
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-white font-display text-xl font-bold">
            {gradeFor(score)}
          </span>
        </div>
        <div
          className="animate-rise"
          style={{ animationDelay: `${start + 0.35}s` }}
        >
          <p className="text-xs font-semibold text-bad">Lost each month</p>
          <p className="font-display text-lg font-bold">
            {formatMoney(revenue.low)}–{formatMoney(revenue.high)}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        {BARS.map((bar, i) => (
          <span
            key={bar}
            className={`h-1.5 animate-grow rounded-full ${bar}`}
            style={{ animationDelay: `${start + 0.5 + i * BAR_STAGGER_S}s` }}
          />
        ))}
      </div>
    </div>
  );
}
