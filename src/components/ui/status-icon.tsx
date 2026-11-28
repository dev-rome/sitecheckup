import {
  CheckCircleIcon,
  CrossCircleIcon,
  WarningIcon,
} from "@/components/ui/icons";
import {
  FINDING_LEVEL,
  STATUS_TEXT_CLASS,
} from "@/lib/constants/status-styles";
import type { FindingStatus } from "@/lib/report";

const ICONS = {
  serious: CrossCircleIcon,
  warning: WarningIcon,
  passed: CheckCircleIcon,
} as const;

interface StatusIconProps {
  status: FindingStatus;
  size?: number;
  /** Give a label only when the icon is the sole thing saying the status. */
  label?: string;
}

export function StatusIcon({ status, size = 16, label }: StatusIconProps) {
  const Icon = ICONS[status];
  return (
    <Icon
      size={size}
      className={`flex-none ${STATUS_TEXT_CLASS[FINDING_LEVEL[status]]}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  );
}
