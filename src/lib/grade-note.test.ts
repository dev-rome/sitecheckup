import { describe, expect, it } from "vitest";
import { gradeNote } from "./grade-note";

describe("gradeNote", () => {
  it("says nothing when every category was scored", () => {
    expect(gradeNote(64, [])).toBeNull();
  });

  it("names a left-out category and how many the grade uses", () => {
    expect(gradeNote(70, ["speed"])).toBe(
      "Speed wasn’t scored, so the grade uses the other four categories.",
    );
    expect(gradeNote(70, ["speed", "trust"])).toBe(
      "Speed and Trust weren’t scored, so the grade uses the other three categories.",
    );
  });

  it("explains a missing grade", () => {
    expect(gradeNote(null, [])).toBe(
      "Too little could be checked to grade this site fairly.",
    );
  });
});
