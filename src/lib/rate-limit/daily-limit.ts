/** Free checks per visitor per day, on top of the firewall's 5 every 10 minutes. */
export const CHECKS_PER_VISITOR_PER_DAY = 10;

/** Free checks per day for the whole site, whoever runs them. */
export const CHECKS_PER_DAY = 500;

/** The part of a rate limiter we use (Upstash's `Ratelimit` fits it). */
export interface Limiter {
  limit(id: string): Promise<{ success: boolean; reset: number }>;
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
    };

/**
 * Counts one check against the visitor's allowance, then the site's. The
 * site's count only moves when the visitor is allowed, so one visitor
 * hammering the button can't use up everyone's checks.
 */
export async function checkDailyLimit(
  limiters: DailyLimiters,
  visitor: string,
): Promise<DailyLimitResult> {
  const own = await limiters.visitor.limit(visitor);
  if (!own.success)
    return { allowed: false, scope: "visitor", reset: own.reset };

  const all = await limiters.site.limit("all");
  if (!all.success) return { allowed: false, scope: "site", reset: all.reset };

  return { allowed: true };
}
