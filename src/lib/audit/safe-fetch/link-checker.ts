import { toAuditUrl } from "@/lib/audit/audit-url";
import { isBlockedAddress } from "@/lib/audit/blocked-addresses";
import { toFetchError } from "@/lib/audit/safe-fetch/fetch-errors";
import {
  createDispatcher,
  requestFollowingRedirects,
  type SafeFetchOptions,
} from "@/lib/audit/safe-fetch/safe-request";

export type LinkStatus =
  | { state: "works"; status: number }
  | { state: "broken"; status: number | null; reason: string }
  | { state: "unchecked"; reason: string };

const PER_LINK_MS = 6_000;
/** Servers that don't support HEAD answer with these; we then ask with GET. */
const NO_HEAD = new Set([405, 501]);
/** Temporary: the site (or its bot protection) was busy or down for a moment. */
const BUSY = new Set([502, 503, 504]);
/** The site refused an automated visit, so we can't say whether the link works. */
const REFUSED = new Set([401, 403, 429]);

function fromStatus(status: number): LinkStatus {
  if (status < 400) return { state: "works", status };
  if (REFUSED.has(status)) {
    return {
      state: "unchecked",
      reason: `the site refused our check (${status})`,
    };
  }
  if (BUSY.has(status)) {
    return {
      state: "unchecked",
      reason: `the site was busy or down for a moment (${status})`,
    };
  }
  const reason =
    status === 404 || status === 410
      ? "page not found"
      : status >= 500
        ? "server error"
        : "error";
  return { state: "broken", status, reason: `${reason} (${status})` };
}

/**
 * Checks whether links work, through the same guarded connections and
 * redirect rules as the page fetch. Only a clear error (404, 410, 5xx, a
 * redirect loop) counts as broken; refusals, busy answers (502–504),
 * timeouts and anything we may
 * not visit count as "couldn't check", never as broken.
 */
export function createLinkChecker(options: SafeFetchOptions = {}) {
  const dispatcher = createDispatcher(options);
  const base = {
    dispatcher,
    accept: "text/html,*/*;q=0.8",
    isBlocked: options.isBlocked ?? isBlockedAddress,
    validateUrl: options.validateUrl ?? toAuditUrl,
  };

  async function check(link: string): Promise<LinkStatus> {
    const signal = AbortSignal.timeout(options.timeoutMs ?? PER_LINK_MS);
    try {
      const url = base.validateUrl(link);
      let { response } = await requestFollowingRedirects({
        ...base,
        url,
        method: "HEAD",
        signal,
      });
      if (NO_HEAD.has(response.status)) {
        ({ response } = await requestFollowingRedirects({
          ...base,
          url,
          method: "GET",
          signal,
        }));
      }
      await response.body?.cancel();
      return fromStatus(response.status);
    } catch (error) {
      const { problem } = toFetchError(error);
      if (problem === "too-many-redirects")
        return { state: "broken", status: null, reason: "redirects in a loop" };
      return {
        state: "unchecked",
        reason:
          problem === "timeout"
            ? "it took too long to answer"
            : "we couldn’t reach it safely",
      };
    }
  }

  return { check, close: () => dispatcher.destroy() };
}
