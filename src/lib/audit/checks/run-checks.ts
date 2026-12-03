import type {
  AnyCheck,
  CannotTell,
  CheckContext,
  CheckOutcome,
} from "@/lib/audit/checks/check";
import type { AuditPage } from "@/lib/audit/page/audit-page";
import type { CategoryId, Finding } from "@/lib/report";

export interface NotChecked {
  id: string;
  category: CategoryId;
  reason: string;
}

export interface CheckRun {
  findings: Finding[];
  /** Checks with no result, and why. Never counted as a pass or a fail. */
  notChecked: NotChecked[];
}

const isProblem = (o: CheckOutcome) => o.status !== "passed";

/** Without a link checker, link checks say so instead of guessing. */
const NO_NETWORK: CheckContext = {
  checkLink: async () => ({
    state: "unchecked",
    reason: "links weren’t checked this time",
  }),
};

async function outcomeOf(
  check: AnyCheck,
  page: AuditPage,
  context: CheckContext,
) {
  return "runAsync" in check ? check.runAsync(page, context) : check.run(page);
}

/** What every kind of check shares: where its result goes in the report. */
type CheckInfo = Pick<AnyCheck, "id" | "category" | "source">;

export const CHECK_ERROR = "This check ran into an error, so it has no result.";

/**
 * Adds one check's outcome to the run. A check that can't tell, or that
 * reports a problem without saying what it means and how to fix it, produces
 * no finding: it's listed under `notChecked` instead, so the report never
 * shows a guess or a half-explained result.
 */
export function record(
  run: CheckRun,
  check: CheckInfo,
  outcome: CheckOutcome | CannotTell,
): void {
  const skip = (reason: string) =>
    run.notChecked.push({ id: check.id, category: check.category, reason });
  if (outcome.status === "cannot-tell") {
    skip(outcome.reason);
  } else if (isProblem(outcome) && !(outcome.meaning && outcome.fix)) {
    skip(
      "This check found a problem but couldn’t explain it, so it’s left out.",
    );
  } else {
    run.findings.push({
      id: check.id,
      category: check.category,
      source: check.source,
      ...outcome,
    });
  }
}

/** Refuses a list where two checks share an id (findings are keyed by it). */
export function assertUniqueIds(checks: CheckInfo[]): void {
  const ids = new Set(checks.map((c) => c.id));
  if (ids.size !== checks.length) throw new Error("Two checks share an id");
}

/**
 * Runs every check on the page. A check that throws is listed as not
 * checked, like one that can't tell (see `record`).
 */
export async function runChecks(
  page: AuditPage,
  checks: AnyCheck[],
  context: CheckContext = NO_NETWORK,
): Promise<CheckRun> {
  assertUniqueIds(checks);
  const run: CheckRun = { findings: [], notChecked: [] };
  for (const check of checks) {
    let outcome: CheckOutcome | CannotTell;
    try {
      outcome = await outcomeOf(check, page, context);
    } catch {
      outcome = { status: "cannot-tell", reason: CHECK_ERROR };
    }
    record(run, check, outcome);
  }
  return run;
}
