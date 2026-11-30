import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BookingCta } from "@/components/report/booking-cta";
import { ReportCover } from "@/components/report/report-cover";
import { ReportSections } from "@/components/report/report-sections";
import { ScoreGrid } from "@/components/report/score-grid";
import { TopFixes } from "@/components/report/top-fixes";
import { ButtonLink } from "@/components/ui/button-link";
import { sampleReport } from "@/data/sample-report";
import { PAGE_CONTAINER } from "@/lib/constants/layout";

export const metadata: Metadata = {
  title: "Sample report",
  description:
    "A sample SiteCheckup report for a fictional plumbing business: grade, lost-revenue estimate and the top fixes.",
};

export default function ReportPage() {
  const report = sampleReport;

  return (
    <>
      <SiteHeader>
        <ButtonLink href="/" variant="dark">
          Check another site
        </ButtonLink>
      </SiteHeader>

      <main id="main">
        <ReportCover {...report} />
        <div
          className={`${PAGE_CONTAINER} flex flex-col gap-10 pt-10 pb-20 lg:gap-12 lg:pt-14 lg:pb-28`}
        >
          <ScoreGrid categories={report.categories} />
          <TopFixes fixes={report.topFixes} />
          <ReportSections
            findings={report.findings}
            categories={report.categories}
          />
          <p className="text-base text-muted">
            <strong className="font-semibold text-ink">What’s working:</strong>{" "}
            {report.strengths}
          </p>
          <BookingCta />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
