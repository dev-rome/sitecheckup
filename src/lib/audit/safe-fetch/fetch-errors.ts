/** Why a page couldn't be fetched, in words a visitor can act on. */
export const FETCH_PROBLEMS = {
  "not-public":
    "That address isn’t on the public internet, so it can’t be checked.",
  "not-found": "We couldn’t find that website. Check the address is right.",
  unreachable: "We couldn’t reach that website. It may be down right now.",
  timeout: "That website took too long to respond.",
  "insecure-certificate":
    "That website’s security certificate isn’t valid, so we stopped.",
  "too-many-redirects": "That address redirects too many times.",
  "bad-redirect": "That website redirected to an address we can’t check.",
  "too-large": "That page is too large to check.",
  "not-html": "That address isn’t a web page.",
  "http-error": "That website returned an error instead of a page.",
  blocked: "That website refused our check.",
} as const;

export type FetchProblem = keyof typeof FETCH_PROBLEMS;

export class AuditFetchError extends Error {
  readonly problem: FetchProblem;
  /** The HTTP status, when the site answered with an error. */
  readonly status?: number;

  constructor(problem: FetchProblem, status?: number) {
    super(FETCH_PROBLEMS[problem]);
    this.name = "AuditFetchError";
    this.problem = problem;
    this.status = status;
  }
}

const CERT_CODES = new Set([
  "CERT_HAS_EXPIRED",
  "CERT_NOT_YET_VALID",
  "DEPTH_ZERO_SELF_SIGNED_CERT",
  "SELF_SIGNED_CERT_IN_CHAIN",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
  "UNABLE_TO_GET_ISSUER_CERT_LOCALLY",
  "ERR_TLS_CERT_ALTNAME_INVALID",
]);

/** The error codes buried in a fetch failure (fetch wraps the real cause). */
export function errorCodes(error: unknown): string[] {
  const codes: string[] = [];
  let current: unknown = error;
  for (let depth = 0; current && depth < 5; depth++) {
    const e = current as {
      code?: string;
      name?: string;
      cause?: unknown;
      errors?: unknown[];
    };
    if (e.code) codes.push(e.code);
    if (e.name) codes.push(e.name);
    e.errors?.forEach((inner) => codes.push(...errorCodes(inner)));
    current = e.cause;
  }
  return codes;
}

/** Turns a low-level network failure into an `AuditFetchError`. */
export function toFetchError(error: unknown): AuditFetchError {
  if (error instanceof AuditFetchError) return error;
  const codes = errorCodes(error);
  const has = (...wanted: string[]) => wanted.some((c) => codes.includes(c));
  if (has("ERR_BLOCKED_ADDRESS")) return new AuditFetchError("not-public");
  if (
    has(
      "TimeoutError",
      "UND_ERR_CONNECT_TIMEOUT",
      "UND_ERR_HEADERS_TIMEOUT",
      "UND_ERR_BODY_TIMEOUT",
    )
  ) {
    return new AuditFetchError("timeout");
  }
  if (has("ENOTFOUND", "EAI_AGAIN", "EAI_NONAME"))
    return new AuditFetchError("not-found");
  if (codes.some((c) => CERT_CODES.has(c)))
    return new AuditFetchError("insecure-certificate");
  return new AuditFetchError("unreachable");
}
