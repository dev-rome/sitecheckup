import type { CSSProperties } from "react";

/**
 * Inline style that delays a CSS animation, in seconds. Pass several delays
 * for an element running several animations (e.g. rise, then tint).
 * Rounded to milliseconds so sums like 0.1 + 0.2 don't print long decimals.
 */
export function delayStyle(...seconds: number[]): CSSProperties {
  return {
    animationDelay: seconds.map((s) => `${Number(s.toFixed(3))}s`).join(", "),
  };
}
