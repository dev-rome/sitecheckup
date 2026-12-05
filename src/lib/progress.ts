/** Shape of the live audit progress. The progress screen reads only this. */

import type { AuditStep } from "@/lib/audit/build-report";

export type StepState = "done" | "running" | "waiting";

export interface ProgressStep {
  label: string;
  state: StepState;
}

const PARTS: { step: AuditStep; label: string }[] = [
  { step: "our-checks", label: "Reaching your site and running our checks" },
  { step: "google", label: "Measuring speed with Google" },
];

const LAST_STEP = "Putting your report together";

/**
 * The steps and the bar from the parts finished so far. Our checks and
 * Google's test run at once and either can finish first; the last step runs
 * once both have. The bar moves only when a step finishes, never on a guess.
 */
export function liveProgress(finished: AuditStep[]): {
  steps: ProgressStep[];
  percent: number;
} {
  const steps: ProgressStep[] = PARTS.map(({ step, label }) => ({
    label,
    state: finished.includes(step) ? "done" : "running",
  }));
  const allDone = steps.every((s) => s.state === "done");
  steps.push({ label: LAST_STEP, state: allDone ? "running" : "waiting" });
  const done = steps.filter((s) => s.state === "done").length;
  return { steps, percent: Math.round((done / steps.length) * 100) };
}
