import type { Report } from "@/lib/report";

/** What the "See it through their eyes" tab can show for a report. */
export type SimulatorSource =
  | { kind: "sample" }
  | { kind: "screenshot"; src: string }
  | { kind: "none"; reason: string };

/**
 * The sample shows Joe's drawn mock-up; a real report shows Google's phone
 * screenshot. With no screenshot there's nothing to show, and the tab says why
 * rather than showing something that isn't their site.
 */
export function simulatorSource(
  report: Pick<Report, "sample" | "screenshot" | "googleSkipped">,
): SimulatorSource {
  if (report.sample) return { kind: "sample" };
  if (report.screenshot) return { kind: "screenshot", src: report.screenshot };
  return {
    kind: "none",
    reason: report.googleSkipped
      ? "The picture comes from Google’s test, which didn’t run this time."
      : "Google’s test didn’t send a picture of the page this time.",
  };
}
