"use client";

import type { ReactNode } from "react";
import { useInView } from "@/lib/hooks/use-in-view";

interface InViewProps {
  children: ReactNode;
  className?: string;
  threshold?: number;
}

/**
 * Plays the CSS animations inside it once, when it scrolls into view.
 * Renders `data-inview="waiting"` (globals.css pauses animations at their
 * start) and switches to "seen" when visible. Without JavaScript the
 * `scripting: none` rule lets animations run, so content is never stuck hidden.
 */
export function InView({ children, className = "", threshold }: InViewProps) {
  const { ref, seen } = useInView<HTMLDivElement>(threshold);

  return (
    <div
      ref={ref}
      data-inview={seen ? "seen" : "waiting"}
      className={className}
    >
      {children}
    </div>
  );
}
