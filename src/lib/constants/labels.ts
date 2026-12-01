import type { CategoryId, FindingStatus, Source } from "@/lib/report";

/** Each report category's name, as shown on screen. */
export const CATEGORY_NAMES: Record<CategoryId, string> = {
  speed: "Speed",
  booking: "Easy to book",
  accessibility: "Accessibility",
  findability: "Findability",
  trust: "Trust",
};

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
