import type { SiteReport } from "@/lib/audit/build-report";
import { findingsText } from "@/lib/audit/format-findings";
import { CATEGORY_NAMES, SOURCE_LABELS } from "@/lib/constants/labels";
import {
  formatDate,
  formatMoney,
  formatPercent,
  formatRate,
} from "@/lib/format";
import type { RevenueEstimate } from "@/lib/report";

const NAME_WIDTH = 14;

function gradeLines(report: SiteReport): string[] {
  const { score, letter, missing } = report.grade;
  const lines = [
    score === null
      ? "No grade: too few categories could be scored to grade the site fairly."
      : `Grade: ${letter} / ${score}`,
  ];
  if (score !== null && missing.length > 0) {
    const names = missing.map((id) => CATEGORY_NAMES[id]).join(", ");
    lines.push(
      `  Left out of the grade: ${names} (the other weights are rescaled).`,
    );
  }
  return [...lines, report.summary];
}

function categoryLines(report: SiteReport): string[] {
  return [
    "",
    "Scores",
    ...report.categories.flatMap((c) => {
      const score = c.score === null ? "  –" : String(c.score).padStart(3);
      const line = `  ${CATEGORY_NAMES[c.id].padEnd(NAME_WIDTH)}${score}  ${SOURCE_LABELS[c.source]}`;
      return c.note ? [line, `      ${c.note}`] : [line];
    }),
  ];
}

function estimateLines(revenue: RevenueEstimate | null, type: string) {
  const heading = `Estimate (${type})`;
  if (revenue === null) {
    return ["", heading, "  No estimate without a grade."];
  }
  if (revenue.lostShare === 0) {
    return ["", heading, "  No estimated loss: the score is high enough."];
  }
  return [
    "",
    heading,
    `  Could be costing you ${formatMoney(revenue.low)}–${formatMoney(revenue.high)} a month.`,
    `  Working: ${revenue.visitorsPerMonth.toLocaleString("en-US")} visitors × ${formatRate(revenue.conversionRate)} get in touch × ${formatMoney(revenue.averageJobValue)} average job × ${formatPercent(revenue.lostShare)} lost, then 40% either side.`,
    "  Lost share = 100 minus the score, to the nearest 5%, at most 50%. It’s an estimate.",
  ];
}

function fixLines(report: SiteReport): string[] {
  if (report.topFixes.length === 0) return [];
  return [
    "",
    "Top fixes",
    ...report.topFixes.map((fix, i) => `  ${i + 1}. ${fix.title}: ${fix.body}`),
  ];
}

/** The whole report as plain text for the terminal. */
export function formatReport(report: SiteReport): string {
  const iso = report.checkedAt.toISOString();
  const google = report.google.ran
    ? `Google’s test: Lighthouse ${report.google.lighthouseVersion} on a simulated phone.`
    : `Google’s test didn’t run: ${report.google.reason}`;
  return [
    `SiteCheckup results for ${report.site}`,
    `Checked ${formatDate(iso.slice(0, 10))} at ${iso.slice(11, 16)} UTC`,
    google,
    "",
    ...gradeLines(report),
    ...categoryLines(report),
    ...estimateLines(report.revenue, report.businessType),
    ...fixLines(report),
    ...findingsText(report.findings, report.notChecked),
  ].join("\n");
}
