import { CHECKS_PER_VISITOR_PER_DAY } from "@/lib/rate-limit/daily-limit";

const MINUTE_MS = 60_000;

/** "in under an hour", "in about 1 hour", "in about 6 hours". */
export function timeUntil(reset: number, now: number): string {
  const minutes = Math.ceil((reset - now) / MINUTE_MS);
  if (minutes < 60) return "in under an hour";
  const hours = Math.round(minutes / 60);
  return `in about ${hours} ${hours === 1 ? "hour" : "hours"}`;
}

/** What a visitor reads when a daily allowance has run out. */
export function limitMessage(
  scope: "visitor" | "site",
  reset: number,
  now: number,
): string {
  const when = timeUntil(reset, now);
  return scope === "visitor"
    ? `You’ve used today’s ${CHECKS_PER_VISITOR_PER_DAY} free checks. You can run more ${when}.`
    : `SiteCheckup has run all its free checks for today. Please try again ${when}.`;
}

/** What a visitor reads when the limit can't be checked right now. */
export const LIMIT_UNAVAILABLE =
  "Checks are paused for a moment. Please try again in a few minutes.";
