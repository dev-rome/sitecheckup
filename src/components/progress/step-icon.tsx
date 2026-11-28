import {
  CheckCircleIcon,
  EmptyCircleIcon,
  SpinnerIcon,
} from "@/components/ui/icons";
import type { StepState } from "@/data/sample-progress";

/** Each label ends with a colon so screen readers say "Done: Reaching your site". */
const STEP_ICONS = {
  done: {
    Icon: CheckCircleIcon,
    label: "Done:",
    className: "text-good animate-pop [animation-delay:480ms]",
  },
  running: {
    Icon: SpinnerIcon,
    label: "In progress:",
    className: "text-trust animate-spin-slow",
  },
  waiting: {
    Icon: EmptyCircleIcon,
    label: "Waiting:",
    className: "text-field",
  },
} as const;

export function StepIcon({ state }: { state: StepState }) {
  const { Icon, label, className } = STEP_ICONS[state];
  return (
    <Icon
      size={24}
      role="img"
      aria-label={label}
      aria-hidden={undefined}
      className={`flex-none ${className}`}
    />
  );
}
