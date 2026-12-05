import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { cannotTell, type AsyncCheck, type Check } from "./check";
import { runChecks } from "./run-checks";

const page = testPage("<title>Joe’s Plumbing</title><h1>Hello</h1>");

const check = (id: string, run: Check["run"]): Check => ({
  id,
  name: `The ${id} check`,
  category: "findability",
  source: "our-check",
  run,
});

describe("runChecks", () => {
  it("turns outcomes into report findings", async () => {
    const { findings, notChecked } = await runChecks(page, [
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

  it("lists a check that can't tell, instead of guessing", async () => {
    const { findings, notChecked } = await runChecks(page, [
      check("hours", () =>
        cannotTell("The page is built by scripts we don’t run."),
      ),
    ]);
    expect(findings).toEqual([]);
    expect(notChecked).toEqual([
      {
        id: "hours",
        name: "The hours check",
        category: "findability",
        reason: "The page is built by scripts we don’t run.",
      },
    ]);
  });

  it("keeps going when a check throws, and lists it", async () => {
    const { findings, notChecked } = await runChecks(page, [
      check("broken", () => {
        throw new Error("boom");
      }),
      check("fine", () => ({ status: "passed", title: "Fine" })),
    ]);
    expect(findings.map((f) => f.id)).toEqual(["fine"]);
    expect(notChecked.map((n) => n.id)).toEqual(["broken"]);
  });

  it("refuses a problem that doesn't explain itself", async () => {
    const { findings, notChecked } = await runChecks(page, [
      check("vague", () => ({ status: "serious", title: "Something’s wrong" })),
    ]);
    expect(findings).toEqual([]);
    expect(notChecked[0]).toMatchObject({
      id: "vague",
      name: "The vague check",
    });
  });

  it("runs a network check with the context it's given", async () => {
    const linkCheck: AsyncCheck = {
      id: "links",
      name: "Links work",
      category: "trust",
      source: "our-check",
      runAsync: async (_, { checkLink }) => {
        const status = await checkLink("https://joesplumbing.com/about");
        return { status: "passed", title: `Link ${status.state}` };
      },
    };
    const { findings } = await runChecks(page, [linkCheck], {
      checkLink: async () => ({ state: "works", status: 200 }),
    });
    expect(findings[0].title).toBe("Link works");
  });

  it("refuses two checks with the same id", async () => {
    const same = check("dup", () => ({ status: "passed", title: "x" }));
    await expect(runChecks(page, [same, same])).rejects.toThrow();
  });
});
