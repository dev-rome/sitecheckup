import { sampleReport } from "@/data/sample-report";
import {
  FINDING_LEVEL,
  STATUS_BG_CLASS,
  STATUS_COLOR_VAR,
} from "@/lib/constants/status-styles";
import { topProblems } from "@/lib/findings";
import { formatMoney } from "@/lib/format";
import { gradeFor } from "@/lib/grade";
import { statusFor } from "@/lib/status";

/**
 * Decorative preview of a finished report, built from the same sample data as
 * /report. Hidden from screen readers: the real report says all of this.
 */
export function SampleCard() {
  const { site, score, revenue, findings } = sampleReport;

  return (
    <div
      aria-hidden="true"
      className="flex min-w-0 animate-rise justify-center [animation-delay:320ms] lg:col-span-5"
    >
      <div className="flex w-full max-w-90 flex-col gap-4.5 rounded-3xl border border-line bg-white p-6 shadow-xl shadow-ink/5">
        <div className="flex items-center gap-4">
          <div
            className="flex size-19 flex-none items-center justify-center rounded-full border-8 font-display text-3xl font-bold"
            style={{ borderColor: STATUS_COLOR_VAR[statusFor(score).level] }}
          >
            {gradeFor(score)}
          </div>
          <div>
            <div className="font-semibold">{site}</div>
            <div className="text-sm text-muted">
              Overall score {score} / 100
            </div>
          </div>
        </div>

        <div className="rounded-xl bg-bad-bg p-4">
          <div className="text-sm font-semibold text-bad">
            Estimated lost revenue
          </div>
          <div className="font-display text-2xl font-bold">
            <span className="whitespace-nowrap">
              {formatMoney(revenue.low)}–{formatMoney(revenue.high)}
            </span>{" "}
            <span className="text-lg font-medium whitespace-nowrap text-muted">
              / mo
            </span>
          </div>
        </div>

        <ol className="flex flex-col gap-2.5 text-sm">
          {topProblems(findings, 3).map((finding, i) => (
            <li
              key={finding.id}
              className="flex animate-rise items-center gap-2.5"
              style={{ animationDelay: `${400 + i * 80}ms` }}
            >
              <span
                className={`flex size-5.5 flex-none items-center justify-center rounded-full text-xs font-bold text-white ${STATUS_BG_CLASS[FINDING_LEVEL[finding.status]]}`}
              >
                {i + 1}
              </span>
              {finding.title}
            </li>
          ))}
        </ol>

        <div className="text-xs text-muted">
          Sample report · fictional business
        </div>
      </div>
    </div>
  );
}
