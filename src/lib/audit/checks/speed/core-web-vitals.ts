import type { PageSpeedResult } from "@/lib/audit/pagespeed/read-result";
import type { FindingStatus } from "@/lib/report";

/** Google's published "good" and "poor" limits for a Core Web Vital. */
export interface VitalLimits {
  /** At or under this is good. */
  good: number;
  /** Over this is poor. */
  poor: number;
}

/** Largest Contentful Paint, in milliseconds (https://web.dev/articles/lcp). */
export const LCP_LIMITS: VitalLimits = { good: 2500, poor: 4000 };

/** Cumulative Layout Shift, unitless (https://web.dev/articles/cls). */
export const CLS_LIMITS: VitalLimits = { good: 0.1, poor: 0.25 };

/** Good passes, needs-improvement is worth fixing, poor is serious. */
export function statusFor(value: number, limits: VitalLimits): FindingStatus {
  if (value <= limits.good) return "passed";
  if (value <= limits.poor) return "warning";
  return "serious";
}

/**
 * The measured value of one of Google's numeric audits, or null when Google
 * didn't measure it (missing, errored, or not a number), so the check can say
 * it can't tell instead of guessing.
 */
export function measured(result: PageSpeedResult, auditId: string) {
  const audit = result.audits[auditId];
  if (!audit || audit.scoreDisplayMode !== "numeric") return null;
  const value = audit.numericValue;
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? value
    : null;
}

/** Rounds up to `places` decimals, ignoring float noise (0.07 × 1000 is 70.000…01). */
function roundUp(value: number, places: number): number {
  const scale = 10 ** places;
  return Math.ceil(Number((value * scale).toFixed(6))) / scale;
}

/**
 * Rounds up, so a value just over a limit never reads as the limit itself
 * (2,549 ms shows as 2.6 s, not a "good" 2.5 s). 4,820 ms → "4.9 s".
 */
export const seconds = (ms: number) => `${roundUp(ms / 1000, 1).toFixed(1)} s`;

/** Layout shift, rounded up to 3 places for the same reason: 0.1004 → "0.101". */
export const shift = (value: number) => String(roundUp(value, 3));
