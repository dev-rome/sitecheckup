import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BookingCta } from "@/components/report/booking-cta";
import { GradeCard } from "@/components/report/grade-card";
import { ReportSections } from "@/components/report/report-sections";
import { RevenueCard } from "@/components/report/revenue-card";
import { SampleBanner } from "@/components/report/sample-banner";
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

      <main
        id="main"
        className={`${PAGE_CONTAINER} flex flex-col gap-5 pt-6 pb-20 sm:gap-7 sm:pt-10`}
      >
        {report.sample && <SampleBanner />}
        <section
          aria-label="Summary"
          className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-2"
        >
          <GradeCard {...report} />
          <RevenueCard revenue={report.revenue} />
        </section>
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
      </main>

      <SiteFooter />
    </>
  );
}
