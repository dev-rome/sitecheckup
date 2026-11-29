import { GradeRing } from "@/components/report/grade-ring";
import { formatDate } from "@/lib/format";
import type { Report } from "@/lib/report";
import { delayStyle } from "@/lib/motion";

type GradeCardProps = Pick<
  Report,
  "score" | "site" | "businessType" | "checkedOn" | "summary"
>;

export function GradeCard({
  score,
  site,
  businessType,
  checkedOn,
  summary,
}: GradeCardProps) {
  return (
    <div
      className="flex animate-rise flex-col items-center gap-5 rounded-2xl border border-line bg-white p-5 text-center sm:flex-row sm:p-7 sm:text-left"
      style={delayStyle(0.08)}
    >
      <GradeRing score={score} />
      <div className="flex min-w-0 flex-col gap-1.5">
        <p className="text-sm text-muted">Report for</p>
        <h1 className="font-display text-2xl font-bold wrap-break-word sm:text-3xl">
          {site}
        </h1>
        <p className="text-base text-muted">
          {businessType} · checked {formatDate(checkedOn)}
        </p>
        <p className="leading-normal">{summary}</p>
      </div>
    </div>
  );
}
