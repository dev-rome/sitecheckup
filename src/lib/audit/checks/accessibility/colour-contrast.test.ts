import { describe, expect, it } from "vitest";
import w3cBefore from "@/lib/audit/pagespeed/fixtures/w3c-before.json";
import {
  readPageSpeedResult,
  type LighthouseAudit,
} from "@/lib/audit/pagespeed/read-result";
import { testResult } from "@/lib/audit/pagespeed/test-result";
import { colourContrast } from "./colour-contrast";

const failing = (label: string, ratio: string) => ({
  node: {
    nodeLabel: label,
    explanation: `Fix any of the following:\n  Element has insufficient color contrast of ${ratio} (foreground color: #777777, background color: #ffffff, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1`,
  },
});

const run = (audit: Partial<LighthouseAudit>) =>
  colourContrast.fromGoogle(testResult({ "color-contrast": audit }));

describe("colour-contrast", () => {
  it("passes when Google finds no text with too little contrast", () => {
    expect(run({ scoreDisplayMode: "binary", score: 1 })).toMatchObject({
      status: "passed",
      title: "Text is easy to read",
    });
  });

  it("passes, saying so, when there was no text to check", () => {
    expect(run({ scoreDisplayMode: "notApplicable" })).toMatchObject({
      status: "passed",
      details: "Google’s test found no text to check.",
    });
  });

  it("names the failing text with its ratio, the ratio it needs and its colours", () => {
    const result = run({
      scoreDisplayMode: "binary",
      score: 0,
      details: { items: [failing("Call us today", "4.48")] },
    });
    expect(result).toMatchObject({
      status: "warning",
      title: "Some text is hard to read",
      meaning: expect.any(String),
      fix: expect.any(String),
      details:
        "1 piece of text fails: “Call us today”: 4.48:1, needs 4.5:1 (#777777 on #ffffff).",
    });
  });

  it("gives the real count with up to three examples", () => {
    const items = ["A", "B", "C", "D", "E"].map((l) => failing(l, "2.1"));
    const result = run({
      scoreDisplayMode: "binary",
      score: 0,
      details: { items },
    });
    expect("details" in result && result.details).toMatch(
      /^5 pieces of text fail, for example: “A”.*“B”.*“C”[^D]*\.$/,
    );
  });

  it("doesn't repeat the same text as several examples", () => {
    const items = [
      failing("Commercial", "4.22"),
      failing("Commercial", "4.22"),
      failing("Contact", "3.1"),
    ];
    const result = run({
      scoreDisplayMode: "binary",
      score: 0,
      details: { items },
    });
    expect("details" in result && result.details).toBe(
      "3 pieces of text fail, for example: “Commercial”: 4.22:1, needs 4.5:1 (#777777 on #ffffff); “Contact”: 3.1:1, needs 4.5:1 (#777777 on #ffffff).",
    );
  });

  it("still reports the problem when the evidence can't be read", () => {
    const result = run({ scoreDisplayMode: "binary", score: 0, details: {} });
    expect(result).toMatchObject({
      status: "warning",
      details: "Google’s test found text without enough contrast.",
    });
  });

  it.each([
    ["missing", undefined],
    ["errored", { scoreDisplayMode: "error" }],
    ["manual", { scoreDisplayMode: "manual" }],
  ])("can't tell when the audit is %s", (_, audit) => {
    const result = audit ? run(audit) : colourContrast.fromGoogle(testResult());
    expect(result.status).toBe("cannot-tell");
  });

  it("reads the W3C demo's real failures", () => {
    const result = colourContrast.fromGoogle(readPageSpeedResult(w3cBefore));
    expect(result).toMatchObject({ status: "warning" });
    expect("details" in result && result.details).toContain(
      "“Free Penguins”: 3.88:1, needs 4.5:1 (#41545d on #a9b8bf)",
    );
  });
});
