import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import {
  CHECKS_PER_DAY,
  CHECKS_PER_VISITOR_PER_DAY,
  checkDailyLimit,
  type DailyLimitResult,
  type DailyLimiters,
} from "@/lib/rate-limit/daily-limit";
import { clientIp, visitorId } from "@/lib/rate-limit/visitor-id";

/** Upstash is asked for a second at most; past that the check runs anyway. */
const TIMEOUT_MS = 1000;

const ALLOWED: DailyLimitResult = { allowed: true };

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
  const daily = (limit: number, prefix: string) =>
    new Ratelimit({
      redis,
      limiter: Ratelimit.fixedWindow(limit, "1 d"),
      prefix,
      timeout: TIMEOUT_MS,
    });
  return {
    visitor: daily(CHECKS_PER_VISITOR_PER_DAY, "daily:visitor"),
    site: daily(CHECKS_PER_DAY, "daily:site"),
  };
}

const limiters = createLimiters();
let warned = false;

/**
 * Checks the daily limits for this request. Missing setup, a missing IP or
 * an Upstash error all let the check run: a storage fault should never block
 * visitors, and the firewall's 10-minute rule still applies.
 */
export async function dailyLimitFor(
  request: Request,
): Promise<DailyLimitResult> {
  const secret = process.env.RATE_LIMIT_SECRET;
  const ip = clientIp(request.headers);
  if (!limiters || !secret || !ip) {
    if (!warned) {
      console.warn(
        "Daily limit is off: Upstash, the secret or the IP is missing.",
      );
      warned = true;
    }
    return ALLOWED;
  }

  try {
    return await checkDailyLimit(limiters, visitorId(ip, secret));
  } catch (error) {
    console.error("Daily limit failed, so the check runs:", error);
    return ALLOWED;
  }
}
