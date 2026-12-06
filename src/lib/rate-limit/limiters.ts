import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import {
  CHECKS_PER_DAY,
  CHECKS_PER_VISITOR_PER_DAY,
  checkDailyLimit,
  whenLimitCantRun,
  type DailyLimitResult,
  type DailyLimiters,
} from "@/lib/rate-limit/daily-limit";
import { clientIp, visitorId } from "@/lib/rate-limit/visitor-id";

/** Upstash is asked for a second at most; past that it counts as down. */
const TIMEOUT_MS = 1000;

/**
 * Built once per server, outside the request, so Upstash's in-memory cache of
 * blocked visitors lasts between requests. The Vercel integration names the
 * variables KV_REST_API_*; Upstash's own names work too.
 */
function createLimiters(): DailyLimiters | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const redis = new Redis({ url, token });
  // Preview and production share one database, so keep their counts apart.
  const env = process.env.VERCEL_ENV ?? "development";
  const daily = (limit: number, scope: string) =>
    new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(limit, "1 d"),
      prefix: `daily:${env}:${scope}`,
      timeout: TIMEOUT_MS,
    });
  return {
    visitor: daily(CHECKS_PER_VISITOR_PER_DAY, "visitor"),
    site: daily(CHECKS_PER_DAY, "site"),
  };
}

const limiters = createLimiters();
let warned = false;

/**
 * Checks the daily limits for this request. If they can't be checked
 * (missing setup, a missing IP, or Upstash down), `whenLimitCantRun` decides:
 * refuse on Vercel, allow locally.
 */
export async function dailyLimitFor(
  request: Request,
): Promise<DailyLimitResult> {
  const secret = process.env.RATE_LIMIT_SECRET;
  const ip = clientIp(request.headers);
  if (!limiters || !secret || !ip) {
    if (!warned) {
      console.warn(
        "Daily limit can't run: Upstash, the secret or the IP is missing.",
      );
      warned = true;
    }
    return whenLimitCantRun(process.env.VERCEL_ENV);
  }

  try {
    const result = await checkDailyLimit(limiters, visitorId(ip, secret));
    if (!result.allowed && result.scope === "unavailable") {
      console.error("Daily limit timed out.");
      return whenLimitCantRun(process.env.VERCEL_ENV);
    }
    return result;
  } catch (error) {
    console.error("Daily limit failed:", error);
    return whenLimitCantRun(process.env.VERCEL_ENV);
  }
}
