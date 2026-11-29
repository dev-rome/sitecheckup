import { describe, expect, it } from "vitest";
import { TOTAL_CHECKS, checkCategories } from "./check-categories";

describe("checkCategories", () => {
  it("lists the five report categories", () => {
    expect(checkCategories.map((c) => c.id)).toEqual([
      "speed",
      "booking",
      "accessibility",
      "findability",
      "trust",
    ]);
  });

  it("weights add up to the whole grade", () => {
    const total = checkCategories.reduce((sum, c) => sum + c.weight, 0);
    expect(total).toBeCloseTo(1);
  });

  it("counts 18 checks, the number the page shows", () => {
    expect(TOTAL_CHECKS).toBe(18);
  });
});
