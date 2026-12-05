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

/** Google's test can take a minute; our checks run alongside it. */
export const maxDuration = 120;

const NO_STORE = { "cache-control": "no-store" };

function refuse(message: string, status: number) {
  const body: AuditEvent = { type: "error", message };
  return Response.json(body, { status, headers: NO_STORE });
}

/**
 * Starts an audit from a page on this site. The body is checked before
 * anything runs; then progress and the report stream back as
 * newline-delimited JSON (see `auditStream`).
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
