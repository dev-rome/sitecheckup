/**
 * Fake progress state for the static progress screen (milestone 2).
 * Milestone 6 replaces this with live steps from the API.
 */
export type StepState = "done" | "running" | "waiting";

export interface ProgressStep {
  label: string;
  state: StepState;
}

export const sampleProgress = {
  percent: 55,
  steps: [
    { label: "Reaching your site", state: "done" },
    { label: "Checking booking, phone and Google basics", state: "done" },
    { label: "Measuring speed with Google", state: "running" },
    { label: "Checking accessibility", state: "waiting" },
    { label: "Adding up what it may cost you", state: "waiting" },
  ] satisfies ProgressStep[],
  tip: "Most people looking for a plumber are on their phone. If calling takes more than one tap, many move on to the next result.",
};
