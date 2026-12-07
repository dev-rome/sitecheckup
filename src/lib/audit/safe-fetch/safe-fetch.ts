import { toAuditUrl } from "@/lib/audit/audit-url";
import { isBlockedAddress } from "@/lib/audit/blocked-addresses";
import { errorCodes, toFetchError } from "@/lib/audit/safe-fetch/fetch-errors";
import {
  finishResponse,
  type FetchedPage,
} from "@/lib/audit/safe-fetch/finish-response";
import { MAX_PAGE_BYTES } from "@/lib/audit/safe-fetch/read-page-body";
import {
  createDispatcher,
  requestFollowingRedirects,
  type SafeFetchOptions,
} from "@/lib/audit/safe-fetch/safe-request";

export type { SafeFetchOptions } from "@/lib/audit/safe-fetch/safe-request";

const TIMEOUT_MS = 15_000;

/**
 * Fetches a home page the way the audit must: address rules on the way in,
 * every connection pinned to a checked public address, each redirect
 * re-validated (at most 5), one 15-second budget for the whole visit, the
 * body capped at 3 MB, and HTML only. Certificates are always verified. One
 * dropped connection is retried before calling a site unreachable.
 * Throws `AuditUrlError` for bad input and `AuditFetchError` for everything else.
 */
export async function fetchPage(
  input: string,
  options: SafeFetchOptions = {},
): Promise<FetchedPage> {
  const validateUrl = options.validateUrl ?? toAuditUrl;
  const started = Date.now();
  const url = validateUrl(input);
  const dispatcher = createDispatcher(options);
  try {
    const { response, redirects } = await requestFollowingRedirects({
      url,
      method: "GET",
      accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
      dispatcher,
      signal: AbortSignal.timeout(options.timeoutMs ?? TIMEOUT_MS),
      isBlocked: options.isBlocked ?? isBlockedAddress,
      validateUrl,
    });
    return await finishResponse(response, {
      requestedUrl: url.href,
      redirects,
      started,
      maxBytes: options.maxBytes ?? MAX_PAGE_BYTES,
    });
  } catch (error) {
    const failure = toFetchError(error);
    if (failure.problem === "unreachable") {
      // So a failure we don't sort yet shows up in the server logs. Only the
      // codes: never the address or anything else the visitor typed.
      console.warn("Couldn’t sort a network failure:", errorCodes(error));
    }
    throw failure;
  } finally {
    await dispatcher.destroy();
  }
}
