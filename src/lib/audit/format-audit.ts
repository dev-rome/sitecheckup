import type { SiteAudit } from "@/lib/audit/audit-site";
import type { NotChecked } from "@/lib/audit/checks/run-checks";
import { CATEGORY_NAMES, FINDING_STATUS_LABELS } from "@/lib/constants/labels";
import { formatDate } from "@/lib/format";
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

function summaryLine(audit: SiteAudit): string {
  const count = (status: FindingStatus) =>
    audit.findings.filter((f) => f.status === status).length;
  return [
    `${count("passed")} passed`,
    `${count("serious")} serious`,
    `${count("warning")} worth fixing`,
    `${audit.notChecked.length} not checked`,
  ].join(", ");
}

/** Plain-text results for the terminal: findings by category, then what wasn't checked. */
export function formatAudit(audit: SiteAudit): string {
  const iso = audit.checkedAt.toISOString();
  const lines = [
    `SiteCheckup results for ${audit.url}`,
    `Checked ${formatDate(iso.slice(0, 10))} at ${iso.slice(11, 16)} UTC`,
  ];

  const categories = [...new Set(audit.findings.map((f) => f.category))];
  for (const category of categories) {
    const inCategory = audit.findings.filter((f) => f.category === category);
    lines.push(
      "",
      CATEGORY_NAMES[category],
      ...inCategory.flatMap(findingLines),
    );
  }

  lines.push(...notCheckedLines(audit.notChecked), "", summaryLine(audit));
  return lines.join("\n");
}
