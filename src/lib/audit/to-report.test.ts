import { describe, expect, it } from "vitest";
import type { SiteReportData } from "./audit-event";
import { toReport } from "./to-report";

const DATA: SiteReportData = {
  site: "https://pipepros.com/",
  checkedAt: "2026-12-04T09:30:00.000Z",
  businessType: "Home services",
  grade: { score: 84, letter: "B", missing: ["speed"] },
  categories: [
    {
      id: "speed",
      score: null,
      source: "lighthouse",
      note: "Google’s speed test gave no result.",
    },
    { id: "booking", score: 100, source: "our-check" },
  ],
  revenue: null,
  findings: [],
  notChecked: [
    {
      id: "load-time",
      name: "Loads quickly on phones",
      category: "speed",
      reason: "Google’s checks are busy right now.",
    },
  ],
  topFixes: [],
  summary: "No problems found in 12 checks.",
  strengths: "Has a booking button.",
  screenReader: null,
  google: { ran: false, reason: "Google’s checks are busy right now." },
};

describe("toReport", () => {
  it("names the page, the day and each category", () => {
    const report = toReport(DATA);
    expect(report).toMatchObject({
      sample: false,
      site: "pipepros.com",
      checkedOn: "2026-12-04",
      businessType: "Home services",
    });
    expect(report.categories.map((c) => c.name)).toEqual([
      "Speed",
      "Easy to book",
    ]);
  });

  it("keeps the path when the page checked isn't the home page", () => {
    const report = toReport({
      ...DATA,
      site: "https://www.w3.org/WAI/demos/bad/before/home.html",
    });
    expect(report.site).toBe("www.w3.org/WAI/demos/bad/before/home.html");
  });

  it("keeps missing parts missing, and says why", () => {
    const report = toReport(DATA);
    expect(report.score).toBe(84);
    expect(report.leftOut).toEqual(["speed"]);
    expect(report.revenue).toBeNull();
    expect(report.googleSkipped).toBe("Google’s checks are busy right now.");
    expect(report.notChecked).toEqual(DATA.notChecked);
    expect(report.categories[0]).toMatchObject({
      score: null,
      note: "Google’s speed test gave no result.",
    });
  });

  it("names no left-out categories when there's no grade at all", () => {
    const report = toReport({
      ...DATA,
      grade: { score: null, letter: null, missing: ["speed", "booking"] },
    });
    expect(report.score).toBeNull();
    expect(report.leftOut).toEqual([]);
  });

  it("leaves googleSkipped out when Google's test ran", () => {
    const report = toReport({
      ...DATA,
      google: { ran: true, lighthouseVersion: "13.6.0", screenshot: null },
    });
    expect(report.googleSkipped).toBeUndefined();
  });

  it("has no screenshot when Google's test didn't run", () => {
    expect(toReport(DATA).screenshot).toBeNull();
  });

  it("passes on Google's screenshot when the test ran", () => {
    const screenshot = "data:image/jpeg;base64,AAAA";
    const report = toReport({
      ...DATA,
      google: { ran: true, lighthouseVersion: "13.6.0", screenshot },
    });
    expect(report.screenshot).toBe(screenshot);
  });
});
