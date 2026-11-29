import type { ReactNode } from "react";
import { delayStyle } from "@/lib/motion";

interface ReceiptLineProps {
  /** "×" or "=" before the label; blank for the first line. */
  op?: string;
  label: ReactNode;
  /** Where the number comes from, shown under the label. */
  source?: string;
  value: string;
  valueClassName?: string;
  className?: string;
  /** Entrance delay in seconds, after the section is in view. */
  delay: number;
  /** Bumps when the line's value changes: replays the flash and the roll. */
  changes?: number;
  children?: ReactNode;
}

/** One line of the estimate receipt: operator, label and source, value. */
export function ReceiptLine({
  op = "",
  label,
  source,
  value,
  valueClassName = "",
  className = "",
  delay,
  changes = 0,
  children,
}: ReceiptLineProps) {
  return (
    <div
      className={`relative -mx-3 flex animate-slide-in flex-col gap-2.5 rounded-xl border-b border-dashed border-line-strong p-3 ${className}`}
      style={delayStyle(delay)}
    >
      {changes > 0 && (
        <span
          key={changes}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-flash rounded-xl"
        />
      )}
      <div className="relative flex items-center gap-3">
        <span
          aria-hidden="true"
          className="w-7 flex-none font-display text-xl font-semibold text-field"
        >
          {op}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium">{label}</span>
          {source && (
            <span className="text-sm text-muted">Source: {source}</span>
          )}
        </span>
        <span className="flex-none overflow-hidden font-display text-2xl font-bold">
          <span
            key={value}
            className={`inline-block animate-roll ${valueClassName}`}
          >
            {value}
          </span>
        </span>
      </div>
      {children}
    </div>
  );
}
