import type { AuditStep, SiteReport } from "@/lib/audit/build-report";

/**
 * What the audit endpoint sends, shared by the server and the check page.
 * Types and plain values only, so the page never pulls in server code.
 */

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
