import type { Category, Finding, FindingStatus } from "./report";

export type FindingFilter = "all" | "problems" | "passed";

export interface FindingGroup {
  category: Category;
  findings: Finding[];
}

const STATUS_ORDER: Record<FindingStatus, number> = {
  serious: 0,
  warning: 1,
  passed: 2,
};

export function countFindings(findings: Finding[]) {
  const passed = findings.filter((f) => f.status === "passed").length;
  return { all: findings.length, problems: findings.length - passed, passed };
}

const bySeverity = (a: Finding, b: Finding) =>
  STATUS_ORDER[a.status] - STATUS_ORDER[b.status];

/** The `limit` most serious problems, in report order within each severity. */
export function topProblems(findings: Finding[], limit: number): Finding[] {
  return findings
    .filter((f) => f.status !== "passed")
    .sort(bySeverity)
    .slice(0, limit);
}

function matches(finding: Finding, filter: FindingFilter): boolean {
  if (filter === "all") return true;
  return filter === "passed"
    ? finding.status === "passed"
    : finding.status !== "passed";
}

/** Findings grouped by category (in report order), most serious first, empty groups dropped. */
export function groupFindings(
  findings: Finding[],
  categories: Category[],
  filter: FindingFilter,
): FindingGroup[] {
  return categories
    .map((category) => ({
      category,
      findings: findings
        .filter((f) => f.category === category.id && matches(f, filter))
        .sort(bySeverity),
    }))
    .filter((group) => group.findings.length > 0);
}
