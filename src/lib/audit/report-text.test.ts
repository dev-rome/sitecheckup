import { describe, expect, it } from "vitest";
import type { CategoryId, Finding, FindingStatus } from "@/lib/report";
import { strengths, summaryLine, topFixes } from "./report-text";

const f = (
  title: string,
  category: CategoryId,
  status: FindingStatus,
): Finding => ({
  id: title,
  title,
  category,
  status,
  source: "our-check",
  ...(status !== "passed" && {
    meaning: `${title} means`,
    fix: `Fix ${title}`,
  }),
});

const FINDINGS = [
  f("Old copyright year", "trust", "warning"),
  f("No booking button", "booking", "serious"),
  f("Slow on phones", "speed", "serious"),
  f("No description", "findability", "warning"),
  f("Missing alt text", "accessibility", "warning"),
  f("Secure connection", "trust", "passed"),
  f("Tap-to-call works", "booking", "passed"),
  f("Page language set", "accessibility", "passed"),
  f("Loads quickly", "speed", "passed"),
];

describe("topFixes", () => {
  it("puts serious first, then the categories that count most", () => {
    expect(topFixes(FINDINGS)).toEqual([
      { title: "No booking button", body: "Fix No booking button" },
      { title: "Slow on phones", body: "Fix Slow on phones" },
      { title: "Missing alt text", body: "Fix Missing alt text" },
    ]);
  });

  it("gives fewer than three when there are fewer problems, and none when there are none", () => {
    expect(topFixes(FINDINGS.slice(0, 1))).toHaveLength(1);
    expect(topFixes(FINDINGS.slice(5))).toEqual([]);
  });
});

describe("summaryLine", () => {
  it("counts serious and worth-fixing problems and names the first fix", () => {
    expect(summaryLine(FINDINGS)).toBe(
      "2 serious problems and 3 worth fixing. Start with: No booking button.",
    );
  });

  it("reads well with one of a kind or none of a kind", () => {
    expect(summaryLine([f("Slow", "speed", "serious")])).toBe(
      "1 serious problem. Start with: Slow.",
    );
    expect(summaryLine([f("Old year", "trust", "warning")])).toBe(
      "1 worth fixing. Start with: Old year.",
    );
  });

  it("says so when nothing is wrong", () => {
    expect(summaryLine(FINDINGS.slice(5))).toBe(
      "No problems found in 4 checks.",
    );
  });
});

describe("strengths", () => {
  it("names up to three passed checks from the categories that count most", () => {
    expect(strengths(FINDINGS)).toBe(
      "Tap-to-call works. Loads quickly. Page language set.",
    );
  });

  it("is honest when nothing passed", () => {
    expect(strengths(FINDINGS.slice(0, 5))).toBe(
      "Nothing passed yet. Start with the fixes above.",
    );
  });
});
