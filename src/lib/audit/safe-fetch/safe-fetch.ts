import { isIP } from "node:net";
import { Agent, fetch } from "undici";
import { toAuditUrl } from "@/lib/audit/audit-url";
import { isBlockedAddress } from "@/lib/audit/blocked-addresses";
import {
  AuditFetchError,
  toFetchError,
} from "@/lib/audit/safe-fetch/fetch-errors";
import {
  createGuardedLookup,
  type Resolve,
} from "@/lib/audit/safe-fetch/guarded-lookup";
import {
  finishResponse,
  type FetchedPage,
} from "@/lib/audit/safe-fetch/finish-response";
import { MAX_PAGE_BYTES } from "@/lib/audit/safe-fetch/read-page-body";

/** Identifies the audit honestly, so site owners can see who visited. */
const USER_AGENT =
  "Mozilla/5.0 (compatible; SiteCheckup/1.0; +https://sitecheckup-delta.vercel.app)";
const TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 5;

/** Test seams: everything defaults to the real, strict behaviour. */
export interface SafeFetchOptions {
  resolve?: Resolve;
  isBlocked?: (address: string) => boolean;
  validateUrl?: (input: string) => URL;
  timeoutMs?: number;
  maxBytes?: number;
}

/**
 * Fetches a home page the way the audit must: address rules on the way in,
 * every connection pinned to a checked public address, each redirect
 * re-validated (at most 5), one 10-second budget for the whole visit, the
 * body capped at 2 MB, and HTML only. Certificates are always verified. One
 * dropped connection is retried before calling a site unreachable.
 * Throws `AuditUrlError` for bad input and `AuditFetchError` for everything else.
 */
export async function fetchPage(
  input: string,
  options: SafeFetchOptions = {},
): Promise<FetchedPage> {
  const {
    resolve,
    isBlocked = isBlockedAddress,
    validateUrl = toAuditUrl,
    timeoutMs = TIMEOUT_MS,
    maxBytes = MAX_PAGE_BYTES,
  } = options;
  const started = Date.now();
  let url = validateUrl(input);
  const requestedUrl = url.href;
  const redirects: string[] = [];
  const signal = AbortSignal.timeout(timeoutMs);
  let retried = false;
  const dispatcher = new Agent({
    connect: { lookup: createGuardedLookup(resolve, isBlocked) },
  });

  try {
    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      // Backstop: sockets skip `lookup` for number addresses.
      if (isIP(url.hostname) !== 0 && isBlocked(url.hostname)) {
        throw new AuditFetchError("not-public");
      }
      const request = () =>
        fetch(url, {
          dispatcher,
          redirect: "manual",
          signal,
          headers: {
            "user-agent": USER_AGENT,
            accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.1",
            "accept-language": "en",
          },
        });
      // A dropped connection is retried once (within the same time budget),
      // so a momentary blip isn't reported as "unreachable".
      const response = await request().catch((error: unknown) => {
        const failure = toFetchError(error);
        if (failure.problem !== "unreachable" || retried || signal.aborted) {
          throw failure;
        }
        retried = true;
        return request();
      });

      const location = response.headers.get("location");
      if (response.status >= 300 && response.status < 400 && location) {
        await response.body?.cancel();
        url = nextUrl(location, url, validateUrl);
        redirects.push(url.href);
        continue;
      }
      return await finishResponse(response, {
        requestedUrl,
        redirects,
        started,
        maxBytes,
      });
    }
    throw new AuditFetchError("too-many-redirects");
  } catch (error) {
    throw toFetchError(error);
  } finally {
    await dispatcher.destroy();
  }
}

function nextUrl(
  location: string,
  from: URL,
  validate: (input: string) => URL,
): URL {
  try {
    return validate(new URL(location, from).href);
  } catch {
    throw new AuditFetchError("bad-redirect");
  }
}
