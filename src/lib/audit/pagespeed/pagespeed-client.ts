import { toAuditUrl } from "@/lib/audit/audit-url";
import {
  PAGESPEED_CATEGORIES,
  PageSpeedResultError,
  readPageSpeedResult,
  type PageSpeedResult,
} from "@/lib/audit/pagespeed/read-result";

const ENDPOINT = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
/** Google loads the page on a simulated phone, which can take a while. */
const TIMEOUT_MS = 60_000;

/** Why Google's test has no result, each with words a visitor can read. */
export const PAGESPEED_PROBLEMS = {
  "not-configured": "Google’s checks aren’t set up here (no API key).",
  "bad-key": "Google refused our API key.",
  quota: "Google’s checks are busy right now (daily limit reached).",
  unreachable: "Google couldn’t load the page to test it.",
  timeout: "Google’s test took too long.",
  failed: "Google’s test didn’t give a result we can trust.",
} as const;

export type PageSpeedProblem = keyof typeof PAGESPEED_PROBLEMS;

export type PageSpeedOutcome =
  | { ok: true; result: PageSpeedResult }
  | { ok: false; problem: PageSpeedProblem; reason: string };

export interface RunOptions {
  apiKey?: string;
  fetch?: typeof fetch;
  timeoutMs?: number;
  /** Stops the test early, e.g. when the rest of the audit already failed. */
  signal?: AbortSignal;
}

/** Lighthouse errors that mean Google's browser never got the page. */
const LOAD_FAILURES =
  /FAILED_DOCUMENT_REQUEST|ERRORED_DOCUMENT_REQUEST|DNS_FAILURE|NOT_HTML|INSECURE_DOCUMENT_REQUEST/;

const fail = (
  problem: PageSpeedProblem,
  reason: string = PAGESPEED_PROBLEMS[problem],
) => ({ ok: false, problem, reason }) as const;

/** The request for a mobile test of the three categories we use, in English. */
export function pageSpeedRequestUrl(page: URL): URL {
  const url = new URL(ENDPOINT);
  url.searchParams.set("url", page.href);
  url.searchParams.set("strategy", "mobile");
  url.searchParams.set("locale", "en");
  for (const category of PAGESPEED_CATEGORIES) {
    url.searchParams.append("category", category);
  }
  return url;
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    const error = (body as { error?: { message?: unknown } }).error;
    return typeof error?.message === "string" ? error.message : "";
  } catch {
    return "";
  }
}

function fromErrorResponse(status: number, message: string) {
  if (status === 429) return fail("quota");
  if (/API key not valid|API_KEY_INVALID/i.test(message))
    return fail("bad-key");
  if (LOAD_FAILURES.test(message)) return fail("unreachable");
  return fail("failed");
}

/**
 * Asks Google's PageSpeed Insights API to test a page on a simulated phone.
 * The key goes in a header, never the URL, so it can't leak into logs. The
 * address is checked with the same rules as our own fetch first. Never
 * throws: every failure comes back as a problem, so the rest of the audit
 * can still run and list Google's checks as "not checked".
 */
export async function runPageSpeed(
  input: string,
  options: RunOptions = {},
): Promise<PageSpeedOutcome> {
  const apiKey = options.apiKey ?? process.env.PAGESPEED_API_KEY;
  if (!apiKey) return fail("not-configured");

  let page: URL;
  try {
    page = toAuditUrl(input);
  } catch (error) {
    return fail("unreachable", (error as Error).message);
  }

  try {
    const response = await (options.fetch ?? fetch)(pageSpeedRequestUrl(page), {
      headers: { "x-goog-api-key": apiKey, accept: "application/json" },
      signal: AbortSignal.any([
        AbortSignal.timeout(options.timeoutMs ?? TIMEOUT_MS),
        ...(options.signal ? [options.signal] : []),
      ]),
    });
    if (!response.ok) {
      return fromErrorResponse(response.status, await errorMessage(response));
    }
    return { ok: true, result: readPageSpeedResult(await response.json()) };
  } catch (error) {
    if ((error as Error).name === "TimeoutError") return fail("timeout");
    if ((error as Error).name === "AbortError") {
      return fail("failed", "Google’s test was stopped.");
    }
    if (error instanceof PageSpeedResultError) {
      return fail("failed", error.message);
    }
    return fail("failed");
  }
}
