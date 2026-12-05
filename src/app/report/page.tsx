import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ReportView } from "@/components/report/report-view";
import { ButtonLink } from "@/components/ui/button-link";
import { sampleReport } from "@/data/sample-report";

export const metadata: Metadata = {
  title: "Sample report",
  description:
    "A sample SiteCheckup report for a fictional plumbing business: grade, lost-revenue estimate and the top fixes.",
};

export default function ReportPage() {
  return (
    <>
      <SiteHeader>
        <ButtonLink href="/" variant="dark">
          Check another site
        </ButtonLink>
      </SiteHeader>

      <main id="main">
        <ReportView report={sampleReport} />
      </main>

      <SiteFooter />
    </>
  );
}
