import { CATEGORY_WEIGHTS } from "@/lib/constants/scoring";
import type { Finding, FindingStatus, Fix } from "@/lib/report";

const TOP = 3;

const SEVERITY: Record<FindingStatus, number> = {
  serious: 0,
  warning: 1,
  passed: 2,
};

/** Serious first, then the categories that count most; ties keep report order. */
const byImportance = (a: Finding, b: Finding) =>
  SEVERITY[a.status] - SEVERITY[b.status] ||
  CATEGORY_WEIGHTS[b.category] - CATEGORY_WEIGHTS[a.category];

const problems = (findings: Finding[]) =>
  findings.filter((f) => f.status !== "passed").sort(byImportance);

const plural = (n: number, one: string, many: string) =>
  `${n} ${n === 1 ? one : many}`;

/** The three fixes that matter most: each problem, and how to fix it. */
export function topFixes(findings: Finding[]): Fix[] {
  return problems(findings)
    .slice(0, TOP)
    .map((f) => ({ title: f.title, body: f.fix ?? "" }));
}

/** One line for the top of the report, worked out from the findings. */
export function summaryLine(findings: Finding[]): string {
  const found = problems(findings);
  if (found.length === 0) {
    return `No problems found in ${plural(findings.length, "check", "checks")}.`;
  }
  const serious = found.filter((f) => f.status === "serious").length;
  const worth = found.length - serious;
  const counts = [
    serious > 0 && plural(serious, "serious problem", "serious problems"),
    worth > 0 && `${worth} worth fixing`,
  ]
    .filter(Boolean)
    .join(" and ");
  return `${counts[0].toUpperCase()}${counts.slice(1)}. Start with: ${found[0].title}.`;
}

/** "What's working": up to three passed checks from the categories that count most. */
export function strengths(findings: Finding[]): string {
  const passed = findings
    .filter((f) => f.status === "passed")
    .sort(byImportance);
  if (passed.length === 0)
    return "Nothing passed yet. Start with the fixes above.";
  return passed
    .slice(0, TOP)
    .map((f) => `${f.title}.`)
    .join(" ");
}
