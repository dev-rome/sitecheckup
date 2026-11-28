import { ComingSoon } from "@/components/report/coming-soon";
import { FindingsPanel } from "@/components/report/findings-panel";
import { ReportTabs } from "@/components/report/report-tabs";
import { countFindings } from "@/lib/findings";
import type { Report } from "@/lib/report";

type ReportSectionsProps = Pick<Report, "findings" | "categories">;

/**
 * The tabbed part of the report. A Server Component: it builds the panels and
 * hands them to the client-side tabs as rendered output.
 */
export function ReportSections({ findings, categories }: ReportSectionsProps) {
  const tabs = [
    {
      id: "findings",
      label: `All findings (${countFindings(findings).all})`,
      content: <FindingsPanel findings={findings} categories={categories} />,
    },
    {
      id: "simulator",
      label: "See it through their eyes",
      content: (
        <ComingSoon>
          See your site the way visitors with colour blindness or blurry vision
          see it.
        </ComingSoon>
      ),
    },
    {
      id: "screen-reader",
      label: "Screen-reader view",
      content: (
        <ComingSoon>
          Hear your home page the way a blind visitor’s screen reader reads it,
          with problems flagged.
        </ComingSoon>
      ),
    },
  ];

  return (
    <section aria-labelledby="details" className="flex flex-col gap-3">
      <h2 id="details" className="sr-only">
        Full report
      </h2>
      <ReportTabs label="Report sections" tabs={tabs} />
    </section>
  );
}
