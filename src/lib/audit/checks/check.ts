import type { AuditPage } from "@/lib/audit/page/audit-page";
import type { CategoryId, FindingStatus, Source } from "@/lib/report";

/** What a check saw: a pass or a problem, explained in plain English. */
export interface CheckOutcome {
  status: FindingStatus;
  title: string;
  /** What this means for the business. Required for problems. */
  meaning?: string;
  /** How to fix it. Required for problems. */
  fix?: string;
  /** The evidence (which images, which link), shown behind "Show details". */
  details?: string;
}

/** The check couldn't see enough to decide, so it reports nothing rather than guess. */
export interface CannotTell {
  status: "cannot-tell";
  reason: string;
}

export interface Check {
  /** Stable id, e.g. "booking-button". Becomes the finding's id. */
  id: string;
  category: CategoryId;
  source: Source;
  run: (page: AuditPage) => CheckOutcome | CannotTell;
}

export const cannotTell = (reason: string): CannotTell => ({
  status: "cannot-tell",
  reason,
});
