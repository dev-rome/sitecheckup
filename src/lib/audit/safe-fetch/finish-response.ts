import type { fetch } from "undici";
import { AuditFetchError } from "@/lib/audit/safe-fetch/fetch-errors";
import { readPageBody } from "@/lib/audit/safe-fetch/read-page-body";

const HTML_TYPES = ["text/html", "application/xhtml+xml"];

export interface FetchedPage {
  requestedUrl: string;
  /** Where the page actually came from, after redirects. */
  finalUrl: string;
  status: number;
  contentType: string;
  html: string;
  /** Every address we were redirected to, in order. */
  redirects: string[];
  /** Response headers, lower-cased names. */
  headers: Record<string, string>;
  elapsedMs: number;
}

interface PageSoFar {
  requestedUrl: string;
  redirects: string[];
  started: number;
  maxBytes: number;
}

/**
 * Accepts only a successful HTML answer: 401/403/429 mean the site refused
 * us, other 4xx/5xx are errors, and anything that isn't HTML is turned away
 * before its body is read.
 */
export async function finishResponse(
  response: Awaited<ReturnType<typeof fetch>>,
  page: PageSoFar,
): Promise<FetchedPage> {
  const { status } = response;
  if (status >= 400 || status < 200) {
    await response.body?.cancel();
    const refused = status === 401 || status === 403 || status === 429;
    throw new AuditFetchError(refused ? "blocked" : "http-error", status);
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (!HTML_TYPES.some((type) => contentType.toLowerCase().startsWith(type))) {
    await response.body?.cancel();
    throw new AuditFetchError("not-html");
  }
  const html = await readPageBody(response.body, contentType, page.maxBytes);
  return {
    requestedUrl: page.requestedUrl,
    finalUrl: response.url,
    status,
    contentType,
    html,
    redirects: page.redirects,
    headers: Object.fromEntries(response.headers),
    elapsedMs: Date.now() - page.started,
  };
}
