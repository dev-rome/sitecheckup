import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { cannotTell, type Check } from "./check";
import { runChecks } from "./run-checks";

const page = testPage("<title>Joe’s Plumbing</title><h1>Hello</h1>");

const check = (id: string, run: Check["run"]): Check => ({
  id,
  category: "findability",
  source: "our-check",
  run,
});

describe("runChecks", () => {
  it("turns outcomes into report findings", () => {
    const { findings, notChecked } = runChecks(page, [
      check("has-title", (p) => ({
        status: "passed",
        title: `Page title: ${p.$("title").text()}`,
      })),
      check("no-description", () => ({
        status: "warning",
        title: "No description on Google",
        meaning: "Google makes one up from the page.",
        fix: "Add a meta description.",
        details: 'No <meta name="description"> found.',
      })),
    ]);
    expect(notChecked).toEqual([]);
    expect(findings).toEqual([
      {
        id: "has-title",
        category: "findability",
        source: "our-check",
        status: "passed",
        title: "Page title: Joe’s Plumbing",
      },
      {
        id: "no-description",
        category: "findability",
        source: "our-check",
        status: "warning",
        title: "No description on Google",
        meaning: "Google makes one up from the page.",
        fix: "Add a meta description.",
        details: 'No <meta name="description"> found.',
      },
    ]);
  });

  it("lists a check that can't tell, instead of guessing", () => {
    const { findings, notChecked } = runChecks(page, [
      check("hours", () =>
        cannotTell("The page is built by scripts we don’t run."),
      ),
    ]);
    expect(findings).toEqual([]);
    expect(notChecked).toEqual([
      {
        id: "hours",
        category: "findability",
        reason: "The page is built by scripts we don’t run.",
      },
    ]);
  });

  it("keeps going when a check throws, and lists it", () => {
    const { findings, notChecked } = runChecks(page, [
      check("broken", () => {
        throw new Error("boom");
      }),
      check("fine", () => ({ status: "passed", title: "Fine" })),
    ]);
    expect(findings.map((f) => f.id)).toEqual(["fine"]);
    expect(notChecked.map((n) => n.id)).toEqual(["broken"]);
  });

  it("refuses a problem that doesn't explain itself", () => {
    const { findings, notChecked } = runChecks(page, [
      check("vague", () => ({ status: "serious", title: "Something’s wrong" })),
    ]);
    expect(findings).toEqual([]);
    expect(notChecked[0].id).toBe("vague");
  });

  it("refuses two checks with the same id", () => {
    const same = check("dup", () => ({ status: "passed", title: "x" }));
    expect(() => runChecks(page, [same, same])).toThrow();
  });
});
