import type { AuditPage } from "@/lib/audit/page/audit-page";
import type { PageSpeedResult } from "@/lib/audit/pagespeed/read-result";
import type { LinkStatus } from "@/lib/audit/safe-fetch/link-checker";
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
  /** What it checks, as the report names it, e.g. "Phone number is tap-to-call". */
  name: string;
  category: CategoryId;
  source: Source;
  run: (page: AuditPage) => CheckOutcome | CannotTell;
}

/** What a check that visits other pages is given: a safe way to test a link. */
export interface CheckContext {
  checkLink: (url: string) => Promise<LinkStatus>;
}

/** A check that needs the network (e.g. working links). Runs after the page checks. */
export interface AsyncCheck {
  id: string;
  name: string;
  category: CategoryId;
  source: Source;
  runAsync: (
    page: AuditPage,
    context: CheckContext,
  ) => Promise<CheckOutcome | CannotTell>;
}

/**
 * A check read from Google's PageSpeed test (a simulated phone) instead of
 * our own fetch of the page. Runs only when Google's test gave a result.
 */
export interface GoogleCheck {
  id: string;
  name: string;
  category: CategoryId;
  source: Source;
  fromGoogle: (result: PageSpeedResult) => CheckOutcome | CannotTell;
}

export type AnyCheck = Check | AsyncCheck;

export const cannotTell = (reason: string): CannotTell => ({
  status: "cannot-tell",
  reason,
});
