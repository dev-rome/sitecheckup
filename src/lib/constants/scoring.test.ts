import { describe, expect, it } from "vitest";
import { CATEGORY_WEIGHTS } from "./scoring";

describe("CATEGORY_WEIGHTS", () => {
  it("adds up to 100%", () => {
    const total = Object.values(CATEGORY_WEIGHTS).reduce(
      (sum, w) => sum + w,
      0,
    );
    expect(total).toBeCloseTo(1);
  });

  it("matches the brief", () => {
    expect(CATEGORY_WEIGHTS).toEqual({
      speed: 0.25,
      booking: 0.25,
      accessibility: 0.2,
      findability: 0.15,
      trust: 0.15,
    });
  });
});
