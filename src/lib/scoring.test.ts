import { describe, expect, it } from "vitest";
import type { CategoryId } from "./report";
import { gradeFromCategories } from "./scoring";

describe("gradeFromCategories", () => {
  const all = (s: Record<CategoryId, number | null>) =>
    (Object.keys(s) as CategoryId[]).map((id) => ({ id, score: s[id] }));

  it("weights each category by the brief and rounds", () => {
    // 45×.25 + 52×.25 + 76×.2 + 88×.15 + 76×.15 = 64.05
    expect(
      gradeFromCategories(
        all({
          speed: 45,
          booking: 52,
          accessibility: 76,
          findability: 88,
          trust: 76,
        }),
      ),
    ).toEqual({ score: 64, missing: [] });
  });

  it("gives 100 for perfect scores", () => {
    expect(
      gradeFromCategories(
        all({
          speed: 100,
          booking: 100,
          accessibility: 100,
          findability: 100,
          trust: 100,
        }),
      ).score,
    ).toBe(100);
  });

  it("rescales the other weights when a category can't be scored", () => {
    // Without speed: (52×.25 + 76×.2 + 88×.15 + 76×.15) / .75 = 70.13
    expect(
      gradeFromCategories(
        all({
          speed: null,
          booking: 52,
          accessibility: 76,
          findability: 88,
          trust: 76,
        }),
      ),
    ).toEqual({ score: 70, missing: ["speed"] });
  });

  it("gives no score with fewer than three scored categories", () => {
    expect(
      gradeFromCategories(
        all({
          speed: null,
          booking: 52,
          accessibility: null,
          findability: 88,
          trust: null,
        }),
      ),
    ).toEqual({ score: null, missing: ["speed", "accessibility", "trust"] });
  });

  it("scores a zero category as zero, not as missing", () => {
    expect(
      gradeFromCategories(
        all({
          speed: 0,
          booking: 0,
          accessibility: 0,
          findability: 0,
          trust: 0,
        }),
      ),
    ).toEqual({ score: 0, missing: [] });
  });

  it("rejects a missing or doubled category", () => {
    const full = all({
      speed: 50,
      booking: 50,
      accessibility: 50,
      findability: 50,
      trust: 50,
    });
    expect(() => gradeFromCategories(full.slice(1))).toThrow(RangeError);
    expect(() =>
      gradeFromCategories([...full.slice(1), { id: "booking", score: 50 }]),
    ).toThrow(RangeError);
  });
});
