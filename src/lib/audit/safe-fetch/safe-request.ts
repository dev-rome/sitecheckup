import { isIP } from "node:net";
import { Agent, fetch } from "undici";
import { isBlockedAddress } from "@/lib/audit/blocked-addresses";
import {
  AuditFetchError,
  toFetchError,
} from "@/lib/audit/safe-fetch/fetch-errors";
import {
  createGuardedLookup,
  type Resolve,
} from "@/lib/audit/safe-fetch/guarded-lookup";

/** Identifies the audit honestly, so site owners can see who visited. */
const USER_AGENT =
  "Mozilla/5.0 (compatible; SiteCheckup/1.0; +https://sitecheckup-delta.vercel.app)";
const MAX_REDIRECTS = 5;

/** Test seams: everything defaults to the real, strict behaviour. */
export interface SafeFetchOptions {
  resolve?: Resolve;
  isBlocked?: (address: string) => boolean;
  validateUrl?: (input: string) => URL;
  timeoutMs?: number;
  maxBytes?: number;
}

/** A connection pool whose every socket goes through the address guard. */
export function createDispatcher(options: SafeFetchOptions): Agent {
  return new Agent({
    connect: {
      lookup: createGuardedLookup(
        options.resolve,
        options.isBlocked ?? isBlockedAddress,
      ),
    },
  });
}

interface SafeRequest {
  url: URL;
  method: "GET" | "HEAD";
  accept: string;
  dispatcher: Agent;
  signal: AbortSignal;
  isBlocked: (address: string) => boolean;
  validateUrl: (input: string) => URL;
}

/**
 * One request, following redirects the safe way: every hop is re-validated
 * (at most 5), number addresses are refused as a backstop (sockets skip
 * `lookup` for them), and one dropped connection is retried. Returns the
 * final, non-redirect response and the addresses we were redirected to.
 */
export async function requestFollowingRedirects(request: SafeRequest) {
  let { url } = request;
  const redirects: string[] = [];
  let retried = false;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (isIP(url.hostname) !== 0 && request.isBlocked(url.hostname)) {
      throw new AuditFetchError("not-public");
    }
    const send = () =>
      fetch(url, {
        method: request.method,
        dispatcher: request.dispatcher,
        redirect: "manual",
        signal: request.signal,
        headers: {
          "user-agent": USER_AGENT,
          accept: request.accept,
          "accept-language": "en",
        },
      });
    const response = await send().catch((error: unknown) => {
      const failure = toFetchError(error);
      if (
        failure.problem !== "unreachable" ||
        retried ||
        request.signal.aborted
      )
        throw failure;
      retried = true;
      return send();
    });
    const location = response.headers.get("location");
    if (response.status >= 300 && response.status < 400 && location) {
      await response.body?.cancel();
      url = nextUrl(location, url, request.validateUrl);
      redirects.push(url.href);
      continue;
    }
    return { response, redirects };
  }
  throw new AuditFetchError("too-many-redirects");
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
