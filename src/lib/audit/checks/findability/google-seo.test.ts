import { describe, expect, it } from "vitest";
import w3cBefore from "@/lib/audit/pagespeed/fixtures/w3c-before.json";
import {
  readPageSpeedResult,
  type LighthouseAudit,
} from "@/lib/audit/pagespeed/read-result";
import { testResult } from "@/lib/audit/pagespeed/test-result";
import { googleSeo } from "./google-seo";

const binary = (score: number, extra: Partial<LighthouseAudit> = {}) => ({
  scoreDisplayMode: "binary",
  score,
  ...extra,
});

const ALL_PASS = {
  "is-crawlable": binary(1),
  "http-status-code": binary(1),
  "link-text": binary(1),
  "crawlable-anchors": binary(1),
  "robots-txt": binary(1),
  hreflang: binary(1),
};

const run = (audits: Record<string, Partial<LighthouseAudit>>) =>
  googleSeo.fromGoogle(testResult(audits));

describe("google-seo", () => {
  it("passes when every decided SEO check passes", () => {
    expect(run(ALL_PASS)).toMatchObject({
      status: "passed",
      title: "Passes Google’s SEO checks",
      details: expect.stringContaining("6 of Google’s SEO checks passed"),
    });
  });

  it("lists each failure in plain words, as worth fixing", () => {
    const result = run({
      ...ALL_PASS,
      "link-text": binary(0, {
        details: {
          items: [
            { text: "Click here" },
            { text: "Click here" },
            { text: "More" },
          ],
        },
      }),
      "robots-txt": binary(0),
    });
    expect(result).toMatchObject({
      status: "warning",
      title: "Fails 2 of Google’s SEO checks",
      meaning: expect.any(String),
      fix: expect.any(String),
      details:
        "Links say things like “click here” instead of where they go: “Click here”, “More”. The robots.txt file has errors.",
    });
  });

  it("is serious when the page tells Google not to list it", () => {
    const result = run({ ...ALL_PASS, "is-crawlable": binary(0) });
    expect(result).toMatchObject({
      status: "serious",
      title: "Google is told not to list this page",
      fix: expect.stringContaining("noindex"),
    });
  });

  it("leaves out what our own checks report, so nothing is said twice", () => {
    const result = run({
      ...ALL_PASS,
      "document-title": binary(0),
      "meta-description": binary(0),
      "image-alt": binary(0),
    });
    expect(result.status).toBe("passed");
  });

  it("ignores checks Google couldn't decide, never counting them as passes", () => {
    const result = run({
      "is-crawlable": binary(1),
      canonical: { scoreDisplayMode: "notApplicable" },
      "robots-txt": { scoreDisplayMode: "manual" },
    });
    expect(result).toMatchObject({
      status: "passed",
      details: expect.stringContaining("1 of Google’s SEO checks passed"),
    });
  });

  it("can't tell when Google ran none of them", () => {
    expect(run({}).status).toBe("cannot-tell");
  });

  it("reads the W3C demo's real failure (link text)", () => {
    const result = googleSeo.fromGoogle(readPageSpeedResult(w3cBefore));
    expect(result).toMatchObject({
      status: "warning",
      title: "Fails 1 of Google’s SEO checks",
      details:
        "Links say things like “click here” instead of where they go: “Click here”.",
    });
  });
});
