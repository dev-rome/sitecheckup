"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Share of the region that must be on screen before it plays. */
const DEFAULT_THRESHOLD = 0.3;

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
export function InView({
  children,
  className = "",
  threshold = DEFAULT_THRESHOLD,
}: InViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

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
