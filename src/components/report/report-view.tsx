import { BookingCta } from "@/components/report/booking-cta";
import { GoogleSkippedNotice } from "@/components/report/google-skipped-notice";
import { ReportCover } from "@/components/report/report-cover";
import { ReportSections } from "@/components/report/report-sections";
import { ScoreGrid } from "@/components/report/score-grid";
import { TopFixes } from "@/components/report/top-fixes";
import { WhatsWorking } from "@/components/report/whats-working";
import { PAGE_CONTAINER } from "@/lib/constants/layout";
import { site } from "@/lib/constants/site";
import type { Report } from "@/lib/report";

/** A whole report, sample or real: the navy cover, then the sections below it. */
export function ReportView({ report }: { report: Report }) {
  return (
    <>
      <ReportCover {...report} />
      <div
        className={`${PAGE_CONTAINER} flex flex-col gap-10 pt-10 pb-20 lg:gap-12 lg:pt-14 lg:pb-28`}
      >
        {report.googleSkipped && (
          <GoogleSkippedNotice reason={report.googleSkipped} />
        )}
        <ScoreGrid categories={report.categories} />
        <TopFixes fixes={report.topFixes} />
        <ReportSections
          findings={report.findings}
          categories={report.categories}
          notChecked={report.notChecked}
          sample={report.sample}
          site={report.site}
          screenshot={report.screenshot}
          googleSkipped={report.googleSkipped}
          screenReader={report.screenReader}
        />
        <WhatsWorking strengths={report.strengths} />
        <BookingCta />
        <p className="hidden text-sm text-muted print:block">
          Checked by {site.name} · {new URL(site.url).host}
        </p>
      </div>
    </>
  );
}
