import { CATEGORY_WEIGHTS } from "@/lib/constants/scoring";
import type { CategoryId } from "@/lib/report";

export interface CheckCategory {
  id: CategoryId;
  name: string;
  /** Share of the overall grade, 0–1. */
  weight: number;
  checks: string[];
}

/** Copy for "What we check": the five report categories and the checks behind each. */
export const checkCategories: CheckCategory[] = [
  {
    id: "speed",
    name: "Speed",
    weight: CATEGORY_WEIGHTS.speed,
    checks: ["Load time on a phone", "Steady while loading"],
  },
  {
    id: "booking",
    name: "Easy to book",
    weight: CATEGORY_WEIGHTS.booking,
    checks: ["Booking or quote button", "Tap-to-call", "Works on phones"],
  },
  {
    id: "accessibility",
    name: "Accessibility",
    weight: CATEGORY_WEIGHTS.accessibility,
    checks: [
      "Image descriptions",
      "Form labels",
      "Colour contrast",
      "Zoom allowed",
      "Page language",
      "Heading order",
    ],
  },
  {
    id: "findability",
    name: "Findability",
    weight: CATEGORY_WEIGHTS.findability,
    checks: [
      "Title and description",
      "Business details for Google",
      "SEO checks",
    ],
  },
  {
    id: "trust",
    name: "Trust",
    weight: CATEGORY_WEIGHTS.trust,
    checks: [
      "Secure connection",
      "Opening hours",
      "Current copyright year",
      "Working links",
    ],
  },
];

/** Total number of checks, counted from the list so it can't drift. */
export const TOTAL_CHECKS = checkCategories.reduce(
  (sum, c) => sum + c.checks.length,
  0,
);
