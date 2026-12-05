import { readScreenshot } from "@/lib/audit/pagespeed/screenshot";

/** The Lighthouse categories we ask Google for. */
export const PAGESPEED_CATEGORIES = [
  "performance",
  "accessibility",
  "seo",
] as const;

export type PageSpeedCategory = (typeof PAGESPEED_CATEGORIES)[number];

/** One Lighthouse audit, keeping only the fields our findings read. */
export interface LighthouseAudit {
  id: string;
  title: string;
  /** 0–1, or null when the audit doesn't apply or couldn't run. */
  score: number | null;
  /** "binary", "numeric", "notApplicable", "error", … */
  scoreDisplayMode: string;
  numericValue?: number;
  displayValue?: string;
  /** Raw evidence (e.g. which elements failed), read by each finding. */
  details?: unknown;
}

/** Google's simulated phone test, reduced to what the report uses. */
export interface PageSpeedResult {
  lighthouseVersion: string;
  /** When Google ran the test (ISO date-time). */
  fetchTime: string;
  /** The page Google ended up testing, after redirects. */
  finalUrl: string;
  /** 0–100 per category, or null when Google couldn't score it. */
  scores: Record<PageSpeedCategory, number | null>;
  audits: Record<string, LighthouseAudit>;
  /** Google's own notes on the run, e.g. a page that redirected. */
  warnings: string[];
  /** The page's first screen on Google's phone, as an image data URL. */
  screenshot: string | null;
}

type UnknownRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is UnknownRecord =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const isScore = (value: unknown): value is number =>
  typeof value === "number" && value >= 0 && value <= 1;

const textOr = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;

function readAudit(id: string, raw: unknown): LighthouseAudit | null {
  if (!isRecord(raw)) return null;
  return {
    id,
    title: textOr(raw.title, id),
    score: isScore(raw.score) ? raw.score : null,
    scoreDisplayMode: textOr(raw.scoreDisplayMode, "error"),
    ...(typeof raw.numericValue === "number" && {
      numericValue: raw.numericValue,
    }),
    ...(typeof raw.displayValue === "string" && {
      displayValue: raw.displayValue,
    }),
    ...(raw.details !== undefined && { details: raw.details }),
  };
}

function readScore(categories: UnknownRecord, id: PageSpeedCategory) {
  const category = categories[id];
  return isRecord(category) && isScore(category.score)
    ? Math.round(category.score * 100)
    : null;
}

/** Why Google's result can't be used. */
export class PageSpeedResultError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PageSpeedResultError";
  }
}

/**
 * Checks Google's response really has the shape we rely on, and keeps only
 * what the report reads. A run Lighthouse itself flags (`runtimeError`) is
 * refused: Google says such a result "may need to be discarded", so we don't
 * score a site on it.
 */
export function readPageSpeedResult(body: unknown): PageSpeedResult {
  const lighthouse = isRecord(body) ? body.lighthouseResult : undefined;
  if (!isRecord(lighthouse)) {
    throw new PageSpeedResultError("The response has no Lighthouse result.");
  }
  const runtimeError = lighthouse.runtimeError;
  if (isRecord(runtimeError) && runtimeError.code) {
    throw new PageSpeedResultError(
      `Google couldn’t test the page (${textOr(runtimeError.code)}).`,
    );
  }
  const { categories, audits: rawAudits } = lighthouse;
  if (!isRecord(categories) || !isRecord(rawAudits)) {
    throw new PageSpeedResultError("The response has no scores or audits.");
  }

  const audits: Record<string, LighthouseAudit> = {};
  for (const [id, raw] of Object.entries(rawAudits)) {
    const audit = readAudit(id, raw);
    if (audit) audits[id] = audit;
  }
  const scores = {
    performance: readScore(categories, "performance"),
    accessibility: readScore(categories, "accessibility"),
    seo: readScore(categories, "seo"),
  };

  return {
    lighthouseVersion: textOr(lighthouse.lighthouseVersion),
    fetchTime: textOr(lighthouse.fetchTime),
    finalUrl: textOr(lighthouse.finalDisplayedUrl, textOr(lighthouse.finalUrl)),
    scores,
    audits,
    warnings: Array.isArray(lighthouse.runWarnings)
      ? lighthouse.runWarnings.filter((w) => typeof w === "string")
      : [],
    screenshot: readScreenshot(rawAudits),
  };
}
