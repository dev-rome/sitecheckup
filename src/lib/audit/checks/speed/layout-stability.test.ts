import { describe, expect, it } from "vitest";
import { readPageSpeedResult } from "@/lib/audit/pagespeed/read-result";
import { measuredAudit, testResult } from "@/lib/audit/pagespeed/test-result";
import w3cBefore from "@/lib/audit/pagespeed/fixtures/w3c-before.json";
import { layoutStability } from "./layout-stability";

const run = (cls: number) =>
  layoutStability.fromGoogle(measuredAudit("cumulative-layout-shift", cls));

describe("layout-stability", () => {
  it("passes a page that barely moves", () => {
    expect(run(0.003)).toEqual({
      status: "passed",
      title: "Page stays steady while loading",
      details:
        "Layout shift score 0.003 on Google’s simulated phone test (Cumulative Layout Shift; good is 0.1 or less).",
    });
  });

  it.each([
    [0.18, "warning"],
    [0.4, "serious"],
  ])(
    "flags a shift of %f as %s, with what it means and how to fix it",
    (cls, status) => {
      expect(run(cls)).toMatchObject({
        status,
        title: "Page jumps around while loading",
        meaning: expect.stringContaining("tap the wrong thing"),
        fix: expect.stringContaining("fixed size"),
      });
    },
  );

  it("can't tell when Google didn't measure it", () => {
    expect(layoutStability.fromGoogle(testResult())).toMatchObject({
      status: "cannot-tell",
    });
  });

  it("passes the W3C demo page on Google's real test", () => {
    const result = layoutStability.fromGoogle(readPageSpeedResult(w3cBefore));
    expect(result).toMatchObject({ status: "passed" });
  });
});
