import type { ScreenReaderView } from "@/lib/report";

export interface ScreenReaderSummary {
  /** How many listed items would trip up a screen-reader user. */
  problems: number;
  /** One line for the top of the list. */
  line: string;
}

/** Counts the problems in a screen-reader list and says it in one line. */
export function screenReaderSummary({
  items,
}: ScreenReaderView): ScreenReaderSummary {
  const problems = items.filter((item) => item.problem).length;
  if (items.length === 0) {
    return {
      problems,
      line: "We didn’t find anything on this page for a screen reader to announce.",
    };
  }
  return {
    problems,
    line:
      problems === 0
        ? "Nothing listed here would trip up a screen-reader user."
        : `${problems} of the ${items.length} things listed would trip up a screen-reader user.`,
  };
}
