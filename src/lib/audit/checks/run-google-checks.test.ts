import { describe, expect, it } from "vitest";
import w3cBefore from "@/lib/audit/pagespeed/fixtures/w3c-before.json";
import { readPageSpeedResult } from "@/lib/audit/pagespeed/read-result";
import { testResult } from "@/lib/audit/pagespeed/test-result";
import type { GoogleCheck } from "./check";
import { googleChecks } from "./google";
import { runGoogleChecks } from "./run-google-checks";

const ok = (result = readPageSpeedResult(w3cBefore)) =>
  ({ ok: true, result }) as const;

describe("runGoogleChecks", () => {
  it("accounts for every Google check exactly once", () => {
    const run = runGoogleChecks(ok());
    const ids = [...run.findings, ...run.notChecked].map((r) => r.id);
    expect(ids.sort()).toEqual(googleChecks.map((c) => c.id).sort());
  });

  it("turns the W3C demo's real results into findings", () => {
    const run = runGoogleChecks(ok());
    const status = Object.fromEntries(
      run.findings.map((f) => [f.id, f.status]),
    );
    expect(status).toEqual({
      "load-time": "passed",
      "layout-stability": "passed",
      "colour-contrast": "warning",
      "google-seo": "warning",
    });
    expect(run.findings.every((f) => f.source === "lighthouse")).toBe(true);
  });

  it("lists every check as not checked, with Google's reason, when the test failed", () => {
    const run = runGoogleChecks({
      ok: false,
      problem: "quota",
      reason: "Google’s checks are busy right now (daily limit reached).",
    });
    expect(run.findings).toEqual([]);
    expect(run.notChecked).toHaveLength(googleChecks.length);
    expect(run.notChecked[0]).toEqual({
      id: "load-time",
      name: "Loads quickly on phones",
      category: "speed",
      reason: "Google’s checks are busy right now (daily limit reached).",
    });
  });

  it("lists a check that can't tell as not checked", () => {
    const run = runGoogleChecks(ok(testResult()));
    expect(run.findings).toEqual([]);
    expect(run.notChecked.map((n) => n.id)).toContain("load-time");
  });

  it("survives a check that throws", () => {
    const broken: GoogleCheck = {
      id: "broken",
      name: "Broken check",
      category: "speed",
      source: "lighthouse",
      fromGoogle: () => {
        throw new Error("boom");
      },
    };
    expect(runGoogleChecks(ok(), [broken]).notChecked).toEqual([
      {
        id: "broken",
        name: "Broken check",
        category: "speed",
        reason: "This check ran into an error, so it has no result.",
      },
    ]);
  });
});
