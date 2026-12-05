import { describe, expect, it } from "vitest";
import { googleChecks } from "./google";
import { allChecks } from "./index";

const checks = [...allChecks, ...googleChecks];

describe("check names", () => {
  it("names all 19 checks", () => {
    expect(checks).toHaveLength(19);
  });

  it("gives each check its own name", () => {
    const names = checks.map((c) => c.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("writes each name as a short label, not a sentence or an id", () => {
    for (const { name } of checks) {
      expect(name).toMatch(/^[A-Z][^.]*[^.\s]$/);
      expect(name.length).toBeLessThanOrEqual(40);
    }
  });
});
