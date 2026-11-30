import type { Check, CheckOutcome } from "@/lib/audit/checks/check";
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

/**
 * Runs every check on the page. A check that can't tell, that throws, or that
 * reports a problem without saying what it means and how to fix it produces
 * no finding: it's listed under `notChecked` instead, so the report never
 * shows a guess or a half-explained result.
 */
export function runChecks(page: AuditPage, checks: Check[]): CheckRun {
  const ids = new Set(checks.map((c) => c.id));
  if (ids.size !== checks.length) throw new Error("Two checks share an id");

  const run: CheckRun = { findings: [], notChecked: [] };
  for (const check of checks) {
    const skip = (reason: string) =>
      run.notChecked.push({ id: check.id, category: check.category, reason });
    let outcome;
    try {
      outcome = check.run(page);
    } catch {
      skip("This check ran into an error, so it has no result.");
      continue;
    }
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
  return run;
}
