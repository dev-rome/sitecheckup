/** Shape of the live audit progress. The progress screen reads only this. */

export type StepState = "done" | "running" | "waiting";

export interface ProgressStep {
  label: string;
  state: StepState;
}
