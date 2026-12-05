import { toAuditUrl } from "@/lib/audit/audit-url";
import { businessTypes } from "@/lib/constants/business-types";

/** The most we read from a request body. A site and two numbers fit easily. */
export const MAX_BODY_BYTES = 4096;

/** Upper limits that keep a mistyped estimate from looking absurd. */
export const MAX_VISITORS = 10_000_000;
export const MAX_JOB_VALUE = 1_000_000;

/** What the page asks for, checked and ready for `buildReport`. */
export interface AuditRequest {
  site: string;
  businessType: string;
  visitorsPerMonth?: number;
  averageJobValue?: number;
}

/** A request we won't run, with words the visitor can act on. */
export class AuditRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuditRequestError";
  }
}

function optionalNumber(value: unknown, max: number, message: string) {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "number" || !(value > 0 && value <= max)) {
    throw new AuditRequestError(message);
  }
  return value;
}

/**
 * Checks the JSON body of an audit request. The site must pass our address
 * rules before anything runs, the business type must be one we know, and the
 * optional estimate numbers must be above 0 and within sensible limits.
 */
export function parseAuditRequest(body: unknown): AuditRequest {
  if (typeof body !== "object" || body === null) {
    throw new AuditRequestError("Enter your website’s address.");
  }
  const { site, type, visitors, value } = body as Record<string, unknown>;

  const address = typeof site === "string" ? site : "";
  toAuditUrl(address);

  const businessType = type ?? "other";
  if (!businessTypes.some((t) => t.id === businessType)) {
    throw new AuditRequestError("Pick a business type from the list.");
  }

  return {
    site: address,
    businessType: businessType as string,
    visitorsPerMonth: optionalNumber(
      visitors,
      MAX_VISITORS,
      "Visitors per month must be a number from 1 to 10,000,000.",
    ),
    averageJobValue: optionalNumber(
      value,
      MAX_JOB_VALUE,
      "Average job value must be a number from $1 to $1,000,000.",
    ),
  };
}

const TOO_BIG = "That request is too big.";

/** Reads the body as text, stopping as soon as it passes the limit. */
async function readText(request: Request): Promise<string> {
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
    throw new AuditRequestError(TOO_BIG);
  }
  if (!request.body) return "";
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return text + decoder.decode();
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new AuditRequestError(TOO_BIG);
    }
    text += decoder.decode(value, { stream: true });
  }
}

/** Reads a JSON body, refusing anything too big to be a real request. */
export async function readJsonBody(request: Request): Promise<unknown> {
  const text = await readText(request);
  try {
    return JSON.parse(text);
  } catch {
    throw new AuditRequestError("That request couldn’t be read.");
  }
}

/**
 * True when a request comes from a page on this same site. Like Next.js's
 * own check for server functions, it compares the Origin header with the
 * host the request was sent to, so other sites' pages can't start audits.
 */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
