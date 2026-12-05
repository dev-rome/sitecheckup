import type { SiteReportData } from "@/lib/audit/audit-event";
import { CATEGORY_NAMES } from "@/lib/constants/labels";
import type { Report } from "@/lib/report";

/** The page that was checked, as shown on the report: host, plus the path when it isn't the home page. */
function pageName(url: string): string {
  const { host, pathname } = new URL(url);
  return pathname === "/" ? host : `${host}${pathname}`;
}

/**
 * Turns a real audit, as the endpoint sends it, into the report the page
 * shows. Missing parts stay missing: a null score, a null estimate and the
 * reason Google's test didn't run all reach the page as they are.
 */
export function toReport(data: SiteReportData): Report {
  return {
    sample: false,
    site: pageName(data.site),
    businessType: data.businessType,
    checkedOn: data.checkedAt.slice(0, 10),
    score: data.grade.score,
    leftOut: data.grade.score === null ? [] : data.grade.missing,
    googleSkipped: data.google.ran ? undefined : data.google.reason,
    summary: data.summary,
    revenue: data.revenue,
    categories: data.categories.map((c) => ({
      id: c.id,
      name: CATEGORY_NAMES[c.id],
      score: c.score,
      source: c.source,
      note: c.note,
    })),
    topFixes: data.topFixes,
    findings: data.findings,
    notChecked: data.notChecked,
    strengths: data.strengths,
    screenshot: data.google.ran ? data.google.screenshot : null,
    screenReader: data.screenReader,
  };
}
