import { describe, expect, it } from "vitest";
import { countFindings, groupFindings, topProblems } from "./findings";
import type { Category, Finding } from "./report";

const categories: Category[] = [
  { id: "speed", name: "Speed", score: 41, source: "lighthouse" },
  { id: "booking", name: "Easy to book", score: 45, source: "our-check" },
  { id: "trust", name: "Trust", score: 70, source: "our-check" },
];

const f = (
  id: string,
  category: Finding["category"],
  status: Finding["status"],
): Finding => ({
  id,
  category,
  status,
  title: id,
  source: "our-check",
});

const findings: Finding[] = [
  f("booking-pass", "booking", "passed"),
  f("booking-warn", "booking", "warning"),
  f("speed-serious", "speed", "serious"),
  f("booking-serious", "booking", "serious"),
  f("trust-pass", "trust", "passed"),
];

describe("countFindings", () => {
  it("counts all, problems and passed", () => {
    expect(countFindings(findings)).toEqual({ all: 5, problems: 3, passed: 2 });
  });
});

describe("groupFindings", () => {
  it("groups by category in category order, problems first", () => {
    const groups = groupFindings(findings, categories, "all");
    expect(groups.map((g) => g.category.id)).toEqual([
      "speed",
      "booking",
      "trust",
    ]);
    expect(groups[1].findings.map((x) => x.id)).toEqual([
      "booking-serious",
      "booking-warn",
      "booking-pass",
    ]);
  });

  it("shows only problems for the problems filter and drops empty groups", () => {
    const groups = groupFindings(findings, categories, "problems");
    expect(groups.map((g) => g.category.id)).toEqual(["speed", "booking"]);
    expect(
      groups.flatMap((g) => g.findings).every((x) => x.status !== "passed"),
    ).toBe(true);
  });

  it("shows only passed checks for the passed filter", () => {
    const groups = groupFindings(findings, categories, "passed");
    expect(groups.flatMap((g) => g.findings.map((x) => x.id))).toEqual([
      "booking-pass",
      "trust-pass",
    ]);
  });
});

describe("topProblems", () => {
  it("returns the most serious problems first, skipping passed checks", () => {
    expect(topProblems(findings, 2).map((x) => x.id)).toEqual([
      "speed-serious",
      "booking-serious",
    ]);
  });

  it("returns fewer when there aren't enough problems", () => {
    expect(topProblems(findings, 10)).toHaveLength(3);
  });
});
