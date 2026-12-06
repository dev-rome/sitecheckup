/** Free checks per visitor per day, on top of the firewall's 5 every 10 minutes. */
export const CHECKS_PER_VISITOR_PER_DAY = 10;

/** Free checks per day for the whole site, whoever runs them. */
export const CHECKS_PER_DAY = 500;

/** The part of a rate limiter we use (Upstash's `Ratelimit` fits it). */
export interface Limiter {
  limit(
    id: string,
  ): Promise<{ success: boolean; reset: number; reason?: string }>;
}

export interface DailyLimiters {
  visitor: Limiter;
  site: Limiter;
}

export type DailyLimitResult =
  | { allowed: true }
  | {
      allowed: false;
      /** Whose allowance ran out: this visitor's, or the whole site's. */
      scope: "visitor" | "site";
      /** When it resets, in milliseconds since 1970. */
      reset: number;
    }
  /** The limit couldn't be checked (no setup, no IP, or storage down). */
  | { allowed: false; scope: "unavailable" };

const ALLOWED: DailyLimitResult = { allowed: true };
const UNAVAILABLE: DailyLimitResult = { allowed: false, scope: "unavailable" };

/**
 * What happens when the limit can't be checked. On Vercel (production and
 * preview) checks stop, so the cap always holds; locally they run, so a fresh
 * clone works without Upstash.
 */
export function whenLimitCantRun(
  vercelEnv: string | undefined,
): DailyLimitResult {
  return vercelEnv ? UNAVAILABLE : ALLOWED;
}

/**
 * Counts one check against the visitor's allowance, then the site's. The
 * site's count only moves when the visitor is allowed, so one visitor
 * hammering the button can't use up everyone's checks. Upstash answers a
 * timeout with `success: true`, so a timeout counts as unavailable instead.
 */
export async function checkDailyLimit(
  limiters: DailyLimiters,
  visitor: string,
): Promise<DailyLimitResult> {
  const own = await limiters.visitor.limit(visitor);
  if (own.reason === "timeout") return UNAVAILABLE;
  if (!own.success)
    return { allowed: false, scope: "visitor", reset: own.reset };

  const all = await limiters.site.limit("all");
  if (all.reason === "timeout") return UNAVAILABLE;
  if (!all.success) return { allowed: false, scope: "site", reset: all.reset };

  return ALLOWED;
}
