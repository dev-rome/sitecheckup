import type { FindingStatus, Source } from "@/lib/report";

/** Where each number came from, in the words shown on screen. */
export const SOURCE_LABELS: Record<Source, string> = {
  lighthouse: "From Google Lighthouse",
  "our-check": "Our check",
  both: "Google Lighthouse and our check",
};

/** Words shown next to a finding's icon, so status never relies on colour alone. */
export const FINDING_STATUS_LABELS: Record<FindingStatus, string> = {
  serious: "Serious",
  warning: "Worth fixing",
  passed: "Passed",
};
