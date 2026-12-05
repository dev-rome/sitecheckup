import { CoverRevenue } from "@/components/report/cover-revenue";
import { GradeRing } from "@/components/report/grade-ring";
import { DomainName } from "@/components/ui/domain-name";
import { PAGE_CONTAINER } from "@/lib/constants/layout";
import { formatDate } from "@/lib/format";
import { gradeNote } from "@/lib/grade-note";
import { delayStyle } from "@/lib/motion";
import type { Report } from "@/lib/report";

type ReportCoverProps = Pick<
  Report,
  | "sample"
  | "site"
  | "businessType"
  | "checkedOn"
  | "score"
  | "leftOut"
  | "summary"
  | "revenue"
>;

/**
 * The navy top of the report, like the home page's hero: grade ring, the site
 * and its one-line summary, and the lost-revenue range. The ring fills as it
 * rises in; with reduced motion everything simply shows finished.
 */
export function ReportCover({
  sample,
  site,
  businessType,
  checkedOn,
  score,
  leftOut,
  summary,
  revenue,
}: ReportCoverProps) {
  const note = gradeNote(score, leftOut);

  return (
    <section aria-label="Report summary" className="bg-ink text-white">
      <div
        className={`${PAGE_CONTAINER} flex flex-col gap-7 pt-8 pb-12 sm:pt-10 lg:pb-14`}
      >
        {sample && (
          <p className="animate-rise self-start rounded-full border border-trust-on-ink/35 px-3.5 py-1.5 text-sm font-medium text-trust-line">
            Sample report · fictional business
          </p>
        )}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div
            className="flex animate-rise flex-col gap-5 sm:flex-row sm:items-center sm:gap-7 lg:col-span-7"
            style={delayStyle(0.1)}
          >
            <GradeRing score={score} size="large" tone="ink" />
            <div className="flex min-w-0 flex-col gap-2">
              <p className="text-sm text-line-strong">Report for</p>
              <h1 className="font-display text-3xl leading-tight font-bold wrap-break-word sm:text-4xl">
                <DomainName domain={site} />
              </h1>
              <p className="text-line-strong">
                {businessType} · checked {formatDate(checkedOn)}
              </p>
              <p className="max-w-lg text-lg leading-relaxed text-line-soft">
                {summary}
              </p>
              {note && <p className="max-w-lg text-line-strong">{note}</p>}
            </div>
          </div>
          <CoverRevenue revenue={revenue} />
        </div>
      </div>
    </section>
  );
}
