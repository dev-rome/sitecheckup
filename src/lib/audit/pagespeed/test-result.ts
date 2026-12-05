import type {
  LighthouseAudit,
  PageSpeedResult,
} from "@/lib/audit/pagespeed/read-result";

/** Test helper: a Google result holding just the audits a test needs. */
export function testResult(
  audits: Record<string, Partial<LighthouseAudit>> = {},
): PageSpeedResult {
  return {
    lighthouseVersion: "13.6.0",
    fetchTime: "2026-12-03T12:00:00.000Z",
    finalUrl: "https://pipepros.com/",
    scores: { performance: null, accessibility: null, seo: null },
    audits: Object.fromEntries(
      Object.entries(audits).map(([id, audit]) => [
        id,
        { id, title: id, score: null, scoreDisplayMode: "numeric", ...audit },
      ]),
    ),
    warnings: [],
    screenshot: null,
  };
}

/** A numeric audit Google measured. */
export const measuredAudit = (id: string, numericValue: number) =>
  testResult({ [id]: { numericValue, score: 0.5 } });
