import { describe, expect, it } from "vitest";
import { statusFor } from "./status";

describe("statusFor", () => {
  it.each([
    [100, "good"],
    [80, "good"],
    [79, "fair"],
    [60, "fair"],
    [59, "poor"],
    [0, "poor"],
  ] as const)("gives %i the status %s", (score, status) => {
    expect(statusFor(score).level).toBe(status);
  });

  it("pairs every level with a plain-English label", () => {
    expect(statusFor(90).label).toBe("Good");
    expect(statusFor(70).label).toBe("Could be better");
    expect(statusFor(40).label).toBe("Needs work");
  });

  it("clamps scores outside 0–100", () => {
    expect(statusFor(140).level).toBe("good");
    expect(statusFor(-5).level).toBe("poor");
  });

  it("rejects non-numbers", () => {
    expect(() => statusFor(Number.NaN)).toThrow(RangeError);
  });
});
