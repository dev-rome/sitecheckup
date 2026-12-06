"use client";

import { useState } from "react";
import { WarningIcon } from "@/components/ui/icons";
import { usePrintReset } from "@/lib/hooks/use-print-reset";
import type { ScreenReaderView } from "@/lib/report";

interface SpokenListProps extends ScreenReaderView {
  /** How many items have a problem; the toggle only shows when there are some. */
  problems: number;
}

/**
 * The screen-reader transcript, in page order, with a toggle to show only
 * the lines that would trip a visitor up. Each problem is in words with an
 * icon, never colour alone.
 */
export function SpokenList({ items, more, problems }: SpokenListProps) {
  const [onlyProblems, setOnlyProblems] = useState(false);
  usePrintReset(() => setOnlyProblems(false));
  const shown = items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !onlyProblems || item.problem);

  return (
    <div className="flex flex-col gap-3">
      {problems > 0 && (
        <button
          type="button"
          aria-pressed={onlyProblems}
          onClick={() => setOnlyProblems((on) => !on)}
          className={`min-h-11 cursor-pointer self-start rounded-full border-2 px-4 py-2 text-sm font-semibold transition-colors duration-200 print:hidden ${onlyProblems ? "border-trust bg-trust-light" : "border-line bg-white hover:border-line-strong"}`}
        >
          Show only problems
        </button>
      )}
      <ol className="divide-y divide-line rounded-2xl border border-line bg-white">
        {shown.map(({ item, index }) => (
          <li
            key={index}
            className="flex break-inside-avoid flex-col gap-1 px-5 py-3"
          >
            <span className={item.role === "heading" ? "font-semibold" : ""}>
              {item.says}
            </span>
            {item.problem && (
              <p className="flex items-start gap-2 text-sm leading-normal text-warn">
                <WarningIcon size={16} className="mt-0.5 flex-none" />
                <span>
                  <span className="sr-only">Problem: </span>
                  {item.problem}
                </span>
              </p>
            )}
          </li>
        ))}
      </ol>
      {more > 0 && !onlyProblems && (
        <p className="text-sm text-muted">…and {more} more on the page.</p>
      )}
    </div>
  );
}
