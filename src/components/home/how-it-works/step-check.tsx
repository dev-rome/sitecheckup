import type { CSSProperties } from "react";
import { checkSteps } from "@/data/home/how-it-works";
import { delayStyle } from "@/lib/motion";

const TICK_STAGGER_S = 0.2;

/** Step 2 illustration: a scan line sweeps a tiny browser while checks tick green. */
export function StepCheck({ start }: { start: number }) {
  return (
    <div className="w-full overflow-hidden rounded-xl border border-line bg-white shadow-lg shadow-ink/5">
      <div className="flex gap-1 bg-line-soft px-2.5 py-1.5">
        <span className="size-1.5 rounded-full bg-line-strong" />
        <span className="size-1.5 rounded-full bg-line-strong" />
        <span className="size-1.5 rounded-full bg-line-strong" />
      </div>
      <div className="relative px-3.5 py-3">
        <span
          className="absolute inset-x-0 top-0 h-0.5 animate-scan bg-trust shadow-lg shadow-trust/40"
          style={
            {
              ...delayStyle(start + 0.15),
              "--scan-distance": "7.5rem",
            } as CSSProperties
          }
        />
        <ul className="flex flex-col gap-2 text-sm">
          {checkSteps.map((label, i) => (
            <li key={label} className="flex items-center gap-2">
              <span
                className="flex size-4 flex-none animate-pop items-center justify-center rounded-full bg-good text-xs text-white"
                style={delayStyle(start + 0.35 + i * TICK_STAGGER_S)}
              >
                ✓
              </span>
              {label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
