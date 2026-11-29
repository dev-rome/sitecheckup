import { describe, expect, it } from "vitest";
import { estimateDefaults, estimateInputs } from "./honest-numbers";

describe("estimate inputs", () => {
  it.each(estimateInputs)("$id default sits on its slider", (input) => {
    const value = estimateDefaults[input.id];
    expect(value).toBeGreaterThanOrEqual(input.min);
    expect(value).toBeLessThanOrEqual(input.max);
    expect(((value - input.min) / input.step) % 1).toBe(0);
  });

  it("formats the rate with half steps", () => {
    const rate = estimateInputs.find((i) => i.id === "rate");
    expect(rate?.format(3.5)).toBe("3.5%");
  });
});
