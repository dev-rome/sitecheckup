import { describe, expect, it } from "vitest";
import { lostCustomersOneIn, possibleMonthlyWork } from "./revenue";

describe("possibleMonthlyWork", () => {
  it("multiplies visitors, conversion rate and average job value", () => {
    expect(
      possibleMonthlyWork({
        visitorsPerMonth: 400,
        conversionRate: 0.03,
        averageJobValue: 450,
      }),
    ).toBeCloseTo(5400);
  });
});

describe("lostCustomersOneIn", () => {
  it("turns a lost share into a plain '1 in N'", () => {
    expect(lostCustomersOneIn(0.35)).toBe(3);
    expect(lostCustomersOneIn(0.5)).toBe(2);
    expect(lostCustomersOneIn(0.1)).toBe(10);
  });

  it("rejects shares outside (0, 1]", () => {
    expect(() => lostCustomersOneIn(0)).toThrow(RangeError);
    expect(() => lostCustomersOneIn(1.2)).toThrow(RangeError);
  });
});
