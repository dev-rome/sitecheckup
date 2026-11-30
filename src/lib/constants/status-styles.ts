import type { FindingStatus } from "@/lib/report";
import type { StatusLevel } from "@/lib/status";

/** Tailwind classes per status level. Literal strings so Tailwind can find them. */
export const STATUS_TEXT_CLASS: Record<StatusLevel, string> = {
  good: "text-good",
  fair: "text-warn",
  poor: "text-bad",
};

export const STATUS_BG_CLASS: Record<StatusLevel, string> = {
  good: "bg-good",
  fair: "bg-warn",
  poor: "bg-bad",
};

/** CSS colour values for places a class can't reach (gradients, bar widths). */
export const STATUS_COLOR_VAR: Record<StatusLevel, string> = {
  good: "var(--color-good)",
  fair: "var(--color-warn)",
  poor: "var(--color-bad)",
};

/** The same colours, brightened to read on navy (the report cover). */
export const STATUS_COLOR_ON_INK_VAR: Record<StatusLevel, string> = {
  good: "var(--color-good-on-ink)",
  fair: "var(--color-warn-on-ink)",
  poor: "var(--color-bad-on-ink)",
};

/** How serious a finding is, on the same scale as category scores. */
export const FINDING_LEVEL: Record<FindingStatus, StatusLevel> = {
  serious: "poor",
  warning: "fair",
  passed: "good",
};
