/** Shape of the report the UI reads, from the sample or a real audit (`toReport`). */

export type CategoryId =
  "speed" | "booking" | "accessibility" | "findability" | "trust";

/** Where a number came from (brief honesty rule: every number shows its source). */
export type Source = "lighthouse" | "our-check" | "both";

export interface Category {
  id: CategoryId;
  name: string;
  /** 0–100, or null when too few of its checks could run. */
  score: number | null;
  source: Source;
  /** Why it wasn't scored, or what its score is based on when that differs. */
  note?: string;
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

/** A check with no result, and why. Never counted as a pass or a fail. */
export interface NotChecked {
  /** The check's id, e.g. "tap-to-call". */
  id: string;
  /** The check's name, e.g. "Phone number is tap-to-call". */
  name: string;
  category: CategoryId;
  reason: string;
}

/** One thing a screen reader announces, in page order. */
export interface SpokenItem {
  role: "heading" | "landmark" | "link" | "button" | "image" | "field";
  /** What it says, e.g. "Heading level 2, Our services". */
  says: string;
  /** For headings: 1–6. */
  level?: number;
  /** Why this would trip up a screen-reader user, when it would. */
  problem?: string;
}

export interface ScreenReaderView {
  items: SpokenItem[];
  /** How many more items the page has past the ones listed. */
  more: number;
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
  /** 0–100, or null when too few categories could be scored to grade fairly. */
  score: number | null;
  /** Categories left out of the grade because they couldn't be scored. */
  leftOut: CategoryId[];
  /** Why Google's test didn't run, when it didn't. */
  googleSkipped?: string;
  summary: string;
  /** Null when there's no grade: we don't estimate without one. */
  revenue: RevenueEstimate | null;
  categories: Category[];
  topFixes: Fix[];
  findings: Finding[];
  notChecked: NotChecked[];
  strengths: string;
  /**
   * The page's first screen on a phone, from Google's test, for the simulator.
   * Null when Google's test didn't run or sent none, and for the sample.
   */
  screenshot: string | null;
  /**
   * What a screen reader announces on the page, worked out from its HTML.
   * Null for a page built by scripts, and for the sample until it has its own.
   */
  screenReader: ScreenReaderView | null;
}
