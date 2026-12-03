import { describe, expect, it } from "vitest";
import { sampleReport } from "@/data/sample-report";
import { lostShareFor, revenueEstimate } from "./revenue-estimate";

describe("lostShareFor", () => {
  it.each([
    [64, 0.35],
    [81, 0.2],
    [57, 0.45],
    [97, 0.05],
    [98, 0],
    [100, 0],
    [50, 0.5],
    [30, 0.5],
    [0, 0.5],
  ])("score %i loses %f", (score, share) => {
    expect(lostShareFor(score)).toBe(share);
  });

  it.each([-1, 101, Number.NaN])("refuses a score of %f", (score) => {
    expect(() => lostShareFor(score)).toThrow(RangeError);
  });
});

describe("revenueEstimate", () => {
  it("reproduces the sample report's estimate exactly", () => {
    expect(
      revenueEstimate({
        score: sampleReport.score,
        businessType: "home-services",
      }),
    ).toEqual(sampleReport.revenue);
  });

  it("works out a plumber with a B / 81", () => {
    // 400 × 3% × $450 = $5,400 possible; × 20% = $1,080; ±40% → $650–$1,510
    expect(
      revenueEstimate({ score: 81, businessType: "home-services" }),
    ).toEqual({
      low: 650,
      high: 1510,
      visitorsPerMonth: 400,
      conversionRate: 0.03,
      averageJobValue: 450,
      lostShare: 0.2,
    });
  });

  it("uses the visitor's own numbers when given", () => {
    const estimate = revenueEstimate({
      score: 64,
      businessType: "home-services",
      visitorsPerMonth: 1000,
      averageJobValue: 200,
    });
    expect(estimate).toMatchObject({
      visitorsPerMonth: 1000,
      averageJobValue: 200,
      conversionRate: 0.03,
    });
  });

  it("falls back to 'Other local business' for an unknown type", () => {
    expect(
      revenueEstimate({ score: 64, businessType: "spaceport" }),
    ).toMatchObject({
      visitorsPerMonth: 500,
      averageJobValue: 100,
      conversionRate: 0.03,
    });
  });

  it("gives a zero loss, not a guess, for a near-perfect site", () => {
    expect(revenueEstimate({ score: 99, businessType: "salon" })).toMatchObject(
      {
        low: 0,
        high: 0,
        lostShare: 0,
      },
    );
  });

  it("gives no estimate without a grade", () => {
    expect(revenueEstimate({ score: null })).toBeNull();
  });

  it.each([
    { visitorsPerMonth: 0 },
    { visitorsPerMonth: -5 },
    { averageJobValue: Number.NaN },
    { conversionRate: 0 },
    { conversionRate: 3 },
  ])("refuses impossible numbers: %o", (override) => {
    expect(() => revenueEstimate({ score: 64, ...override })).toThrow(
      RangeError,
    );
  });
});
