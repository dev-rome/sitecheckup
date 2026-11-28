import { describe, expect, it } from "vitest";
import { gradeFor } from "./grade";

describe("gradeFor", () => {
  it.each([
    [100, "A"],
    [90, "A"],
    [89, "B"],
    [80, "B"],
    [79, "C"],
    [70, "C"],
    [69, "D"],
    [60, "D"],
    [59, "F"],
    [0, "F"],
  ])("gives %i a %s", (score, grade) => {
    expect(gradeFor(score)).toBe(grade);
  });

  it("clamps scores outside 0–100", () => {
    expect(gradeFor(140)).toBe("A");
    expect(gradeFor(-5)).toBe("F");
  });

  it("rejects non-numbers", () => {
    expect(() => gradeFor(Number.NaN)).toThrow(RangeError);
  });
});
