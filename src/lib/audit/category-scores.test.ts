import { describe, expect, it } from "vitest";
import type { NotChecked } from "@/lib/audit/checks/run-checks";
import type { CategoryId, Finding, FindingStatus } from "@/lib/report";
import { categoryScores, type ScoreInputs } from "./category-scores";

const finding = (
  id: string,
  category: CategoryId,
  status: FindingStatus,
): Finding => ({
  id,
  category,
  status,
  title: id,
  source: "our-check",
  ...(status !== "passed" && { meaning: "m", fix: "f" }),
});

const skipped = (id: string, category: CategoryId): NotChecked => ({
  id,
  category,
  reason: "couldn’t tell",
});

/** All 15 of our checks passing, plus Google's four findings. */
const PASSING: Finding[] = [
  ...["booking-button", "tap-to-call", "works-on-phones"].map((id) =>
    finding(id, "booking", "passed"),
  ),
  ...[
    "image-alt",
    "form-labels",
    "zoom-allowed",
    "page-language",
    "heading-order",
  ].map((id) => finding(id, "accessibility", "passed")),
  ...["business-details", "page-title", "page-description"].map((id) =>
    finding(id, "findability", "passed"),
  ),
  ...[
    "secure-connection",
    "opening-hours",
    "copyright-year",
    "working-links",
  ].map((id) => finding(id, "trust", "passed")),
];

const GOOGLE = { performance: 42, accessibility: 77, seo: 85 };

const scores = (inputs: Partial<ScoreInputs>) =>
  Object.fromEntries(
    categoryScores({
      findings: PASSING,
      notChecked: [],
      google: GOOGLE,
      ...inputs,
    }).map((c) => [c.id, c]),
  );

const replace = (id: string, status: FindingStatus) =>
  PASSING.map((f) => (f.id === id ? { ...f, status } : f));

describe("categoryScores", () => {
  it("lists the five categories in report order", () => {
    expect(Object.keys(scores({}))).toEqual([
      "speed",
      "booking",
      "accessibility",
      "findability",
      "trust",
    ]);
  });

  it("takes Speed from Google's performance score", () => {
    expect(scores({}).speed).toEqual({
      id: "speed",
      score: 42,
      source: "lighthouse",
    });
  });

  it("averages our checks: passed 100, worth fixing 50, serious 0", () => {
    const findings = replace("booking-button", "serious");
    const withWarning = findings.map((f) =>
      f.id === "tap-to-call" ? { ...f, status: "warning" as const } : f,
    );
    // (0 + 50 + 100) / 3 = 50
    expect(scores({ findings: withWarning }).booking).toEqual({
      id: "booking",
      score: 50,
      source: "our-check",
    });
  });

  it("makes Accessibility and Findability half Google's, half ours", () => {
    // Accessibility: ours (0 + 4×100) / 5 = 80, Google 77 → 78.5 → 79
    const result = scores({ findings: replace("image-alt", "serious") });
    expect(result.accessibility).toEqual({
      id: "accessibility",
      score: 79,
      source: "both",
    });
    // Findability: ours 100, Google 85 → 92.5 → 93
    expect(result.findability.score).toBe(93);
  });

  it("doesn't count Google's own findings twice", () => {
    const withGoogle = [
      ...PASSING,
      {
        ...finding("colour-contrast", "accessibility", "warning"),
        source: "lighthouse" as const,
      },
      {
        ...finding("google-seo", "findability", "serious"),
        source: "lighthouse" as const,
      },
    ];
    expect(scores({ findings: withGoogle })).toEqual(scores({}));
  });

  it("leaves out checks that couldn't run", () => {
    const findings = PASSING.filter((f) => f.id !== "copyright-year");
    const result = scores({
      findings: findings.map((f) =>
        f.id === "opening-hours" ? { ...f, status: "warning" as const } : f,
      ),
      notChecked: [skipped("copyright-year", "trust")],
    });
    // (100 + 50 + 100) / 3 = 83.3 → 83
    expect(result.trust.score).toBe(83);
  });

  it("won't score a category when fewer than half its checks ran", () => {
    const gone = ["booking-button", "tap-to-call"];
    const result = scores({
      findings: PASSING.filter((f) => !gone.includes(f.id)),
      notChecked: gone.map((id) => skipped(id, "booking")),
    });
    expect(result.booking).toEqual({
      id: "booking",
      score: null,
      source: "our-check",
      note: "Not scored: only 1 of our 3 checks could run.",
    });
  });

  it("scores half of a category's checks (2 of 4) as enough", () => {
    const gone = ["opening-hours", "copyright-year"];
    const result = scores({
      findings: PASSING.filter((f) => !gone.includes(f.id)),
      notChecked: gone.map((id) => skipped(id, "trust")),
    });
    expect(result.trust.score).toBe(100);
  });

  it("uses our half alone, and says so, when Google's test failed", () => {
    const result = scores({ google: null });
    expect(result.speed).toMatchObject({ score: null });
    expect(result.accessibility).toEqual({
      id: "accessibility",
      score: 100,
      source: "our-check",
      note: "Our checks only: Google’s test gave no result.",
    });
  });

  it("uses Google's half alone, and says so, when too few of ours ran", () => {
    const gone = ["page-title", "page-description"];
    const result = scores({
      findings: PASSING.filter((f) => !gone.includes(f.id)),
      notChecked: gone.map((id) => skipped(id, "findability")),
    });
    expect(result.findability).toEqual({
      id: "findability",
      score: 85,
      source: "lighthouse",
      note: "Google’s score only: only 1 of our 3 checks could run.",
    });
  });

  it("can't score a both-sources category with neither half", () => {
    const gone = ["page-title", "page-description", "business-details"];
    const result = scores({
      google: null,
      findings: PASSING.filter((f) => !gone.includes(f.id)),
      notChecked: gone.map((id) => skipped(id, "findability")),
    });
    expect(result.findability).toMatchObject({
      score: null,
      note: expect.stringContaining("Not scored"),
    });
  });

  it("treats a Google score it couldn't read as missing", () => {
    const result = scores({ google: { ...GOOGLE, seo: null } });
    expect(result.findability).toMatchObject({
      score: 100,
      source: "our-check",
    });
  });
});
