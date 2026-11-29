import { StepIcon } from "@/components/progress/step-icon";
import type { ProgressStep } from "@/data/sample-progress";
import { delayStyle } from "@/lib/motion";

const STEP_STAGGER_S = 0.08;

export function ProgressSteps({ steps }: { steps: ProgressStep[] }) {
  return (
    <ol className="flex flex-col rounded-xl border border-line bg-white px-4 py-2">
      {steps.map((step, i) => (
        <li
          key={step.label}
          className={`flex min-h-13 animate-rise items-center gap-3 border-line-soft not-last:border-b ${
            step.state === "waiting" ? "text-muted" : ""
          }`}
          style={delayStyle((i + 1) * STEP_STAGGER_S)}
        >
          <StepIcon state={step.state} />
          <span
            className={step.state === "running" ? "font-semibold" : undefined}
          >
            {step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}
