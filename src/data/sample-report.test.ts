import { describe, expect, it } from "vitest";
import { TOTAL_CHECKS, checkCategories } from "@/data/home/check-categories";
import { businessTypes } from "@/lib/constants/business-types";
import { CATEGORY_WEIGHTS } from "@/lib/constants/scoring";
import { gradeFor } from "@/lib/grade";
import { estimatedMonthlyLoss } from "@/lib/revenue";
import { sampleReport } from "./sample-report";

const { categories, findings, revenue, topFixes } = sampleReport;

describe("sample report", () => {
  it("scores the five weighted categories, in the home page's order", () => {
    expect(categories.map((c) => c.id)).toEqual(
      checkCategories.map((c) => c.id),
    );
    expect(categories.map((c) => c.id).sort()).toEqual(
      Object.keys(CATEGORY_WEIGHTS).sort(),
    );
  });

  it("keeps every score a whole number from 0 to 100", () => {
    for (const score of [
      sampleReport.score,
      ...categories.map((c) => c.score),
    ]) {
      expect(Number.isInteger(score)).toBe(true);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it("has one finding per check, each in a known category", () => {
    expect(findings).toHaveLength(TOTAL_CHECKS);
    const ids = new Set(categories.map((c) => c.id));
    expect(findings.every((f) => ids.has(f.category))).toBe(true);
    expect(new Set(findings.map((f) => f.id)).size).toBe(findings.length);
  });

  it("explains and fixes every problem in plain English", () => {
    for (const f of findings.filter((f) => f.status !== "passed")) {
      expect(f.meaning, f.id).toBeTruthy();
      expect(f.fix, f.id).toBeTruthy();
    }
  });

  it("lists three top fixes", () => {
    expect(topFixes).toHaveLength(3);
  });

  it("shows a range that contains the worked-out monthly loss", () => {
    const loss = estimatedMonthlyLoss(revenue);
    expect(revenue.low).toBeLessThan(revenue.high);
    expect(loss).toBeGreaterThanOrEqual(revenue.low);
    expect(loss).toBeLessThanOrEqual(revenue.high);
  });

  it("works out a D / 64 and the home-services estimate, as before", () => {
    expect(sampleReport.score).toBe(64);
    expect(gradeFor(sampleReport.score)).toBe("D");
    expect(revenue).toEqual({
      low: 1130,
      high: 2650,
      visitorsPerMonth: 400,
      conversionRate: 0.03,
      averageJobValue: 450,
      lostShare: 0.35,
    });
  });

  it("names the business type by its label", () => {
    expect(businessTypes.map((t) => t.label)).toContain(
      sampleReport.businessType,
    );
  });
});
