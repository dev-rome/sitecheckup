import {
  AuditRequestError,
  isSameOrigin,
  parseAuditRequest,
  readJsonBody,
  type AuditRequest,
} from "@/lib/audit/audit-request";
import type { AuditEvent } from "@/lib/audit/audit-event";
import { auditStream } from "@/lib/audit/audit-stream";
import { AuditUrlError } from "@/lib/audit/audit-url";
import { buildReport } from "@/lib/audit/build-report";
import {
  LIMIT_UNAVAILABLE,
  limitMessage,
} from "@/lib/rate-limit/limit-message";
import { dailyLimitFor } from "@/lib/rate-limit/limiters";

/** Google's test can take a minute; our checks run alongside it. */
export const maxDuration = 120;

const NO_STORE = { "cache-control": "no-store" };

/** How long to wait, in seconds, when the limit can't be checked. */
const UNAVAILABLE_RETRY_S = 60;

function refuse(message: string, status: number, headers?: HeadersInit) {
  const body: AuditEvent = { type: "error", message };
  return Response.json(body, {
    status,
    headers: { ...NO_STORE, ...headers },
  });
}

/**
 * Starts an audit from a page on this site. The body is checked before
 * anything runs, and only a valid request counts towards the daily limits.
 * Then progress and the report stream back as newline-delimited JSON (see
 * `auditStream`).
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) {
    return refuse("Audits can only be started from SiteCheckup.", 403);
  }

  let audit: AuditRequest;
  try {
    audit = parseAuditRequest(await readJsonBody(request));
  } catch (error) {
    if (error instanceof AuditRequestError || error instanceof AuditUrlError) {
      return refuse(error.message, 400);
    }
    throw error;
  }

  const daily = await dailyLimitFor(request);
  if (!daily.allowed && daily.scope === "unavailable") {
    return refuse(LIMIT_UNAVAILABLE, 503, {
      "retry-after": String(UNAVAILABLE_RETRY_S),
    });
  }
  if (!daily.allowed) {
    const now = Date.now();
    const seconds = Math.max(1, Math.ceil((daily.reset - now) / 1000));
    return refuse(limitMessage(daily.scope, daily.reset, now), 429, {
      "retry-after": String(seconds),
    });
  }

  const stream = auditStream((onProgress, stop) =>
    buildReport(audit.site, {
      businessType: audit.businessType,
      visitorsPerMonth: audit.visitorsPerMonth,
      averageJobValue: audit.averageJobValue,
      onProgress,
      signal: AbortSignal.any([stop, request.signal]),
    }),
  );
  return new Response(stream, {
    headers: { ...NO_STORE, "content-type": "application/x-ndjson" },
  });
}
