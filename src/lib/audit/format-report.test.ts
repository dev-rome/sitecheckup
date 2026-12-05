import { describe, expect, it } from "vitest";
import type { SiteReport } from "./build-report";
import { formatReport } from "./format-report";

const REPORT: SiteReport = {
  site: "https://pipepros.com/",
  checkedAt: new Date("2026-12-03T12:05:00Z"),
  businessType: "Home services",
  grade: { score: 81, letter: "B", missing: [] },
  categories: [
    { id: "speed", score: 54, source: "lighthouse" },
    { id: "booking", score: 100, source: "our-check" },
    { id: "accessibility", score: 89, source: "both" },
    {
      id: "findability",
      score: 85,
      source: "lighthouse",
      note: "Google’s score only: only 1 of our 3 checks could run.",
    },
    { id: "trust", score: 88, source: "our-check" },
  ],
  revenue: {
    low: 650,
    high: 1510,
    visitorsPerMonth: 1200,
    conversionRate: 0.03,
    averageJobValue: 450,
    lostShare: 0.2,
  },
  findings: [
    {
      id: "load-time",
      category: "speed",
      source: "lighthouse",
      status: "serious",
      title: "Takes 10.9 seconds to load on phones",
      meaning: "Visitors wait.",
      fix: "Shrink the images.",
    },
  ],
  notChecked: [],
  topFixes: [
    {
      title: "Takes 10.9 seconds to load on phones",
      body: "Shrink the images.",
    },
  ],
  summary:
    "1 serious problem. Start with: Takes 10.9 seconds to load on phones.",
  strengths: "Has a booking button.",
  screenReader: null,
  google: { ran: true, lighthouseVersion: "13.6.0", screenshot: null },
};

const text = (report: Partial<SiteReport> = {}) =>
  formatReport({ ...REPORT, ...report });

describe("formatReport", () => {
  it("opens with the page, the time and where Google's numbers came from", () => {
    expect(text().split("\n").slice(0, 3)).toEqual([
      "SiteCheckup results for https://pipepros.com/",
      "Checked 3 Dec 2026 at 12:05 UTC",
      "Google’s test: Lighthouse 13.6.0 on a simulated phone.",
    ]);
  });

  it("shows the grade and the summary", () => {
    expect(text()).toContain(
      "Grade: B / 81\n1 serious problem. Start with: Takes 10.9 seconds to load on phones.",
    );
  });

  it("lists each category's score, source and note", () => {
    expect(text()).toContain("  Speed          54  From Google Lighthouse");
    expect(text()).toContain(
      "  Findability    85  From Google Lighthouse\n      Google’s score only: only 1 of our 3 checks could run.",
    );
  });

  it("shows the estimate with its working", () => {
    expect(text()).toContain("  Could be costing you $650–$1,510 a month.");
    expect(text()).toContain(
      "  Working: 1,200 visitors × 3% get in touch × $450 average job × 20% lost, then 40% either side.",
    );
  });

  it("lists the top fixes in order", () => {
    expect(text()).toContain(
      "Top fixes\n  1. Takes 10.9 seconds to load on phones: Shrink the images.",
    );
  });

  it("says why Google's test didn't run, and which category was left out", () => {
    const output = text({
      google: {
        ran: false,
        reason: "Google’s checks aren’t set up here (no API key).",
      },
      grade: { score: 84, letter: "B", missing: ["speed"] },
      categories: REPORT.categories.map((c) =>
        c.id === "speed"
          ? { ...c, score: null, note: "Google’s speed test gave no result." }
          : c,
      ),
    });
    expect(output).toContain(
      "Google’s test didn’t run: Google’s checks aren’t set up here (no API key).",
    );
    expect(output).toContain(
      "  Left out of the grade: Speed (the other weights are rescaled).",
    );
    expect(output).toContain("  Speed           –  From Google Lighthouse");
  });

  it("gives no grade or estimate when too little could be scored", () => {
    const output = text({
      grade: {
        score: null,
        letter: null,
        missing: ["speed", "booking", "trust"],
      },
      revenue: null,
    });
    expect(output).toContain("No grade: too few categories could be scored");
    expect(output).toContain("No estimate without a grade.");
  });

  it("says there's no loss rather than showing $0–$0", () => {
    const output = text({
      revenue: { ...REPORT.revenue!, low: 0, high: 0, lostShare: 0 },
    });
    expect(output).toContain("No estimated loss: the score is high enough.");
    expect(output).not.toContain("$0–$0");
  });
});
