import type {
  GoogleCheck,
  CannotTell,
  CheckOutcome,
} from "@/lib/audit/checks/check";
import { googleChecks } from "@/lib/audit/checks/google";
import {
  assertUniqueIds,
  CHECK_ERROR,
  record,
  type CheckRun,
} from "@/lib/audit/checks/run-checks";
import type { PageSpeedOutcome } from "@/lib/audit/pagespeed/pagespeed-client";

/**
 * Reads every Google check from Google's test, with the same rules as our
 * own checks. When Google's test gave no result, each check is listed as not
 * checked with Google's reason, never as a pass or a fail.
 */
export function runGoogleChecks(
  google: PageSpeedOutcome,
  checks: GoogleCheck[] = googleChecks,
): CheckRun {
  assertUniqueIds(checks);
  const run: CheckRun = { findings: [], notChecked: [] };
  for (const check of checks) {
    let outcome: CheckOutcome | CannotTell;
    if (!google.ok) {
      outcome = { status: "cannot-tell", reason: google.reason };
    } else {
      try {
        outcome = check.fromGoogle(google.result);
      } catch {
        outcome = { status: "cannot-tell", reason: CHECK_ERROR };
      }
    }
    record(run, check, outcome);
  }
  return run;
}
