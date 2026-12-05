import { AuditRequestError } from "@/lib/audit/audit-request";
import { AuditUrlError } from "@/lib/audit/audit-url";
import type { AuditStep, SiteReport } from "@/lib/audit/build-report";
import { AuditFetchError } from "@/lib/audit/safe-fetch/fetch-errors";

/** A report as sent to the page: the same, with the time as ISO text. */
export type SiteReportData = Omit<SiteReport, "checkedAt"> & {
  checkedAt: string;
};

/** One line of the stream, and the body of an error response. */
export type AuditEvent =
  | { type: "progress"; step: AuditStep }
  | { type: "report"; report: SiteReportData }
  | { type: "error"; message: string };

export const GENERIC_ERROR =
  "Something went wrong on our side. Please try again.";

/** The audit to run, told where to report progress and when to stop. */
type Run = (
  onProgress: (step: AuditStep) => void,
  signal: AbortSignal,
) => Promise<SiteReport>;

/**
 * Words for the page. Problems with the address or the site itself are
 * explained; anything else is logged here and given a generic message, so
 * internal details never reach the visitor.
 */
export function messageFor(error: unknown): string {
  if (
    error instanceof AuditUrlError ||
    error instanceof AuditFetchError ||
    error instanceof AuditRequestError
  ) {
    return error.message;
  }
  console.error(error);
  return GENERIC_ERROR;
}

/**
 * Runs an audit and streams it as newline-delimited JSON: a progress line as
 * each part finishes, then the report or an error. If the visitor leaves,
 * the stream is cancelled and the audit is told to stop.
 */
export function auditStream(run: Run): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const stop = new AbortController();
  let open = true;

  return new ReadableStream({
    async start(controller) {
      const send = (event: AuditEvent) => {
        if (!open) return;
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      try {
        const report = await run(
          (step) => send({ type: "progress", step }),
          stop.signal,
        );
        send({
          type: "report",
          report: { ...report, checkedAt: report.checkedAt.toISOString() },
        });
      } catch (error) {
        send({ type: "error", message: messageFor(error) });
      }
      if (open) {
        open = false;
        controller.close();
      }
    },
    cancel() {
      open = false;
      stop.abort();
    },
  });
}
