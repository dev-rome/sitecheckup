import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { FindingsPanel } from "@/components/report/findings-panel";
import { ReportTabs } from "@/components/report/report-tabs";
import { ScoreGrid } from "@/components/report/score-grid";
import { GradeCard, RevenueCard } from "@/components/report/summary-cards";
import { TopFixes } from "@/components/report/top-fixes";
import { sampleReport } from "@/data/sample-report";
import { countFindings } from "@/lib/findings";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sample report",
  description:
    "A sample SiteCheckup report for a fictional plumbing business: grade, lost-revenue estimate and the top fixes.",
};

export default function ReportPage() {
  const report = sampleReport;
  const { all } = countFindings(report.findings);

  return (
    <>
      <SiteHeader>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-[10px] bg-ink px-3 text-[15px] font-medium text-white hover:bg-ink-soft sm:px-4 sm:text-base"
        >
          Check another site
        </Link>
      </SiteHeader>

      <main
        id="main"
        className="mx-auto flex w-full max-w-[1120px] flex-col gap-5 px-4 pt-5 pb-16 sm:gap-7 sm:px-6 sm:pt-10"
      >
        {report.sample && (
          <p className="rounded-[10px] border border-warn-line bg-warn-bg px-3.5 py-2.5 text-sm">
            Sample report for a fictional business. Your own report will look
            like this.
          </p>
        )}

        <section aria-label="Summary" className="flex flex-wrap gap-5 sm:gap-6">
          <GradeCard report={report} />
          <RevenueCard report={report} />
        </section>

        <ScoreGrid categories={report.categories} />

        <TopFixes fixes={report.topFixes} />

        <section aria-labelledby="details" className="flex flex-col gap-3">
          <h2 id="details" className="sr-only">
            Full report
          </h2>
          <ReportTabs
            label="Report sections"
            tabs={[
              {
                id: "findings",
                label: `All findings (${all})`,
                content: (
                  <FindingsPanel
                    findings={report.findings}
                    categories={report.categories}
                  />
                ),
              },
              {
                id: "simulator",
                label: "See it through their eyes",
                content: (
                  <ComingSoon>
                    See your site the way visitors with colour blindness or
                    blurry vision see it.
                  </ComingSoon>
                ),
              },
              {
                id: "screen-reader",
                label: "Screen-reader view",
                content: (
                  <ComingSoon>
                    Hear your home page the way a blind visitor’s screen reader
                    reads it, with problems flagged.
                  </ComingSoon>
                ),
              },
            ]}
          />
        </section>

        <p className="text-[15px] text-muted">
          <strong className="font-semibold text-ink">What’s working:</strong>{" "}
          {report.strengths}
        </p>

        <section
          aria-labelledby="book"
          className="flex animate-reveal flex-wrap items-center justify-between gap-5 rounded-2xl bg-ink p-6 text-white sm:p-8"
        >
          <div className="flex flex-[1_1_420px] flex-col gap-1.5">
            <h2
              id="book"
              className="font-display text-xl font-bold sm:text-2xl"
            >
              Want these fixed?
            </h2>
            <p className="leading-normal text-line-strong">
              I’m {site.ownerName}, a web developer for local businesses. Book a
              free 15-minute call and I’ll walk you through this report.
            </p>
          </div>
          <a
            href={site.bookingUrl}
            className="inline-flex min-h-[52px] lift items-center rounded-[10px] bg-trust-on-ink px-6 font-bold text-ink"
          >
            Book a free call
          </a>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

function ComingSoon({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[14px] border border-dashed border-line-strong bg-white p-6">
      <p className="font-semibold">Coming soon</p>
      <p className="mt-1 leading-normal text-muted">{children}</p>
    </div>
  );
}
