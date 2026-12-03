import type { NotChecked } from "@/lib/audit/checks/run-checks";
import { CATEGORY_NAMES, FINDING_STATUS_LABELS } from "@/lib/constants/labels";
import type { Finding, FindingStatus } from "@/lib/report";

/** A mark per status, always next to its word, so meaning never relies on the mark. */
const MARKS: Record<FindingStatus, string> = {
  serious: "✗",
  warning: "!",
  passed: "✓",
};

const INDENT = "      ";

function findingLines(finding: Finding): string[] {
  const label = FINDING_STATUS_LABELS[finding.status];
  const lines = [`  ${MARKS[finding.status]} ${label}: ${finding.title}`];
  if (finding.meaning) lines.push(`${INDENT}What it means: ${finding.meaning}`);
  if (finding.fix) lines.push(`${INDENT}How to fix it: ${finding.fix}`);
  if (finding.details) lines.push(`${INDENT}Details: ${finding.details}`);
  return lines;
}

function notCheckedLines(items: NotChecked[]): string[] {
  if (items.length === 0) return [];
  return [
    "",
    "Not checked (never counted as a pass or a fail)",
    ...items.map(
      (item) =>
        `  - ${CATEGORY_NAMES[item.category]}, ${item.id}: ${item.reason}`,
    ),
  ];
}

function countLine(findings: Finding[], notChecked: NotChecked[]): string {
  const count = (status: FindingStatus) =>
    findings.filter((f) => f.status === status).length;
  return [
    `${count("passed")} passed`,
    `${count("serious")} serious`,
    `${count("warning")} worth fixing`,
    `${notChecked.length} not checked`,
  ].join(", ");
}

/** Findings by category, then what wasn't checked, then a count of each. */
export function findingsText(
  findings: Finding[],
  notChecked: NotChecked[],
): string[] {
  const lines: string[] = [];
  const categories = [...new Set(findings.map((f) => f.category))];
  for (const category of categories) {
    const inCategory = findings.filter((f) => f.category === category);
    lines.push(
      "",
      CATEGORY_NAMES[category],
      ...inCategory.flatMap(findingLines),
    );
  }
  lines.push(
    ...notCheckedLines(notChecked),
    "",
    countLine(findings, notChecked),
  );
  return lines;
}
