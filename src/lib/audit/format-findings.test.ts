import { describe, expect, it } from "vitest";
import type { NotChecked } from "./checks/run-checks";
import { findingsText } from "./format-findings";
import type { Finding } from "@/lib/report";

const findings: Finding[] = [
  {
    id: "booking-button",
    category: "booking",
    source: "our-check",
    status: "serious",
    title: "No booking button",
    meaning: "Visitors can't book.",
    fix: "Add a Book now button.",
    details: "Looked for buttons and links.",
  },
  {
    id: "page-title",
    category: "findability",
    source: "our-check",
    status: "passed",
    title: "Page has a clear title",
  },
  {
    id: "tap-to-call",
    category: "booking",
    source: "our-check",
    status: "warning",
    title: "Phone number isn't tappable",
    meaning: "Phone visitors must copy it.",
    fix: "Make it a tel: link.",
  },
];

const notChecked: NotChecked[] = [
  { id: "working-links", category: "trust", reason: "no links to check" },
];

describe("findingsText", () => {
  const text = findingsText(findings, notChecked).join("\n");

  it("groups findings under their category, in the order they ran", () => {
    expect(text.indexOf("Easy to book")).toBeLessThan(
      text.indexOf("Findability"),
    );
    expect(text.indexOf("No booking button")).toBeLessThan(
      text.indexOf("Phone number isn't tappable"),
    );
  });

  it("says each status in words, with its meaning, fix and evidence", () => {
    expect(text).toContain("  ✗ Serious: No booking button");
    expect(text).toContain("What it means: Visitors can't book.");
    expect(text).toContain("How to fix it: Add a Book now button.");
    expect(text).toContain("Details: Looked for buttons and links.");
    expect(text).toContain("  ! Worth fixing: Phone number isn't tappable");
    expect(text).toContain("  ✓ Passed: Page has a clear title");
  });

  it("lists what wasn't checked separately, never as a pass or fail", () => {
    expect(text).toContain("Not checked (never counted as a pass or a fail)");
    expect(text).toContain("  - Trust, working-links: no links to check");
  });

  it("ends with a count of each result", () => {
    expect(text.split("\n").at(-1)).toBe(
      "1 passed, 1 serious, 1 worth fixing, 1 not checked",
    );
  });

  it("leaves out the not-checked section when everything was checked", () => {
    expect(findingsText(findings, []).join("\n")).not.toContain("Not checked");
  });
});
