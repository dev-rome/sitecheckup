/** Shape of an audit report. The UI reads only this, so milestone 3+ can swap the data source. */

export type CategoryId =
  "speed" | "booking" | "accessibility" | "findability" | "trust";

/** Where a number came from (brief honesty rule: every number shows its source). */
export type Source = "lighthouse" | "our-check" | "both";

export interface Category {
  id: CategoryId;
  name: string;
  score: number;
  source: Source;
}

export type FindingStatus = "serious" | "warning" | "passed";

export interface Finding {
  id: string;
  category: CategoryId;
  status: FindingStatus;
  title: string;
  /** One plain-English line: what this means. Omitted for passed checks. */
  meaning?: string;
  /** One plain-English line: how to fix it. Omitted for passed checks. */
  fix?: string;
  /** Technical detail, hidden behind "Show details". */
  details?: string;
  source: Source;
}

export interface Fix {
  title: string;
  body: string;
}

export interface RevenueEstimate {
  /** Low and high ends of the monthly range, in dollars. */
  low: number;
  high: number;
  visitorsPerMonth: number;
  /** Share of visitors who would normally get in touch, 0–1. */
  conversionRate: number;
  averageJobValue: number;
  /** Share of that possible work the problems lose, 0–1. */
  lostShare: number;
}

export interface Report {
  /** True for the fictional demo business. */
  sample: boolean;
  site: string;
  businessType: string;
  /** ISO date (YYYY-MM-DD). */
  checkedOn: string;
  score: number;
  summary: string;
  revenue: RevenueEstimate;
  categories: Category[];
  topFixes: Fix[];
  findings: Finding[];
  strengths: string;
}

export const SOURCE_LABELS: Record<Source, string> = {
  lighthouse: "From Google Lighthouse",
  "our-check": "Our check",
  both: "Google Lighthouse and our check",
};
