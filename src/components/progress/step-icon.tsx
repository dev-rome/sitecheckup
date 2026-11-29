import {
  CheckCircleIcon,
  EmptyCircleIcon,
  SpinnerIcon,
} from "@/components/ui/icons";
import type { StepState } from "@/data/sample-progress";
import { delayStyle } from "@/lib/motion";

/** Each label ends with a colon so screen readers say "Done: Reaching your site". */
const STEP_ICONS = {
  done: {
    Icon: CheckCircleIcon,
    label: "Done:",
    className: "text-good animate-pop",
    /** The tick pops in after the list has risen. */
    delay: 0.48,
  },
  running: {
    Icon: SpinnerIcon,
    label: "In progress:",
    className: "text-trust animate-spin-slow",
    delay: undefined,
  },
  waiting: {
    Icon: EmptyCircleIcon,
    label: "Waiting:",
    className: "text-field",
    delay: undefined,
  },
} as const;

export function StepIcon({ state }: { state: StepState }) {
  const { Icon, label, className, delay } = STEP_ICONS[state];
  return (
    <Icon
      size={24}
      role="img"
      aria-label={label}
      aria-hidden={undefined}
      className={`flex-none ${className}`}
      style={delay === undefined ? undefined : delayStyle(delay)}
    />
  );
}
