import { GradeRing } from "@/components/grade-ring";
import { formatDate, formatMoney, formatPercent } from "@/lib/format";
import type { Report } from "@/lib/report";

export function GradeCard({ report }: { report: Report }) {
  return (
    <div className="flex flex-[1_1_340px] animate-rise flex-col items-center gap-5 rounded-2xl border border-line bg-white p-5 text-center [animation-delay:80ms] sm:flex-row sm:p-7 sm:text-left">
      <GradeRing score={report.score} />
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-sm text-muted">Report for</p>
        <h1 className="font-display text-[1.375rem] font-bold break-words sm:text-[1.75rem]">
          {report.site}
        </h1>
        <p className="text-[15px] text-muted">
          {report.businessType} · checked {formatDate(report.checkedOn)}
        </p>
        <p className="leading-normal">{report.summary}</p>
      </div>
    </div>
  );
}

export function RevenueCard({ report }: { report: Report }) {
  const r = report.revenue;
  const possible = r.visitorsPerMonth * r.conversionRate * r.averageJobValue;
  const oneIn = Math.round(1 / r.lostShare);

  return (
    <div className="flex flex-[1_1_340px] animate-rise flex-col gap-2.5 rounded-2xl border border-t-4 border-line border-t-bad bg-white p-5 [animation-delay:160ms] sm:p-7">
      <h2 className="text-sm font-semibold text-bad">Estimated lost revenue</h2>
      <p className="font-display text-[1.875rem] leading-[1.1] font-bold sm:text-[2.5rem]">
        {formatMoney(r.low)}–{formatMoney(r.high)}
        <span className="text-base font-medium text-muted sm:text-xl">
          {" "}
          / month
        </span>
      </p>
      <p className="text-[15px] leading-normal text-ink-soft">
        About 1 in {oneIn} people who’d likely hire you leave before getting in
        touch.
      </p>
      <details className="text-sm text-ink-soft">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-trust">
          How we worked this out
        </summary>
        <p className="leading-relaxed">
          {r.visitorsPerMonth.toLocaleString("en-US")} visitors a month ×{" "}
          {formatPercent(r.conversionRate)} who’d normally get in touch ×{" "}
          {formatMoney(r.averageJobValue)} average job = {formatMoney(possible)}{" "}
          of possible work. The problems below lose an estimated{" "}
          {formatPercent(r.lostShare)} of it. Shown as a range because every
          business is different.
        </p>
      </details>
    </div>
  );
}
