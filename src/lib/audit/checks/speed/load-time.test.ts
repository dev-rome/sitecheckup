import { describe, expect, it } from "vitest";
import { readPageSpeedResult } from "@/lib/audit/pagespeed/read-result";
import { measuredAudit, testResult } from "@/lib/audit/pagespeed/test-result";
import w3cBefore from "@/lib/audit/pagespeed/fixtures/w3c-before.json";
import { loadTime } from "./load-time";

const run = (ms: number) =>
  loadTime.fromGoogle(measuredAudit("largest-contentful-paint", ms));

describe("load-time", () => {
  it("passes a page whose main content shows within 2.5 s", () => {
    expect(run(2100)).toEqual({
      status: "passed",
      title: "Loads quickly on phones",
      details:
        "The main content showed after 2.1 s on Google’s simulated phone test (Largest Contentful Paint; good is 2.5 s or less).",
    });
  });

  it("calls 2.5–4 s worth fixing, with what it means and how to fix it", () => {
    expect(run(3200)).toMatchObject({
      status: "warning",
      title: "Takes 3.2 seconds to load on phones",
      meaning: expect.stringContaining("Visitors on phones wait"),
      fix: expect.stringContaining("images"),
    });
  });

  it("calls over 4 s serious", () => {
    expect(run(17_100)).toMatchObject({
      status: "serious",
      title: "Takes 17.1 seconds to load on phones",
    });
  });

  it("can't tell when Google didn't measure it", () => {
    expect(loadTime.fromGoogle(testResult())).toMatchObject({
      status: "cannot-tell",
    });
  });

  it("passes the W3C demo page on Google's real test (0.8 s)", () => {
    const result = loadTime.fromGoogle(readPageSpeedResult(w3cBefore));
    expect(result).toMatchObject({ status: "passed" });
    expect("details" in result && result.details).toContain("0.8 s");
  });
});
