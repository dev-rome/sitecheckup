import { describe, expect, it } from "vitest";
import { testResult } from "@/lib/audit/pagespeed/test-result";
import {
  CLS_LIMITS,
  LCP_LIMITS,
  measured,
  seconds,
  shift,
  statusFor,
} from "./core-web-vitals";

describe("statusFor", () => {
  it.each([
    [2500, "passed"],
    [2501, "warning"],
    [4000, "warning"],
    [4001, "serious"],
  ])("LCP %i ms is %s", (value, status) => {
    expect(statusFor(value, LCP_LIMITS)).toBe(status);
  });

  it.each([
    [0, "passed"],
    [0.1, "passed"],
    [0.11, "warning"],
    [0.25, "warning"],
    [0.26, "serious"],
  ])("CLS %f is %s", (value, status) => {
    expect(statusFor(value, CLS_LIMITS)).toBe(status);
  });
});

describe("measured", () => {
  it("reads a numeric audit's value", () => {
    const result = testResult({ lcp: { numericValue: 1234 } });
    expect(measured(result, "lcp")).toBe(1234);
  });

  it.each([
    ["missing", testResult()],
    [
      "errored",
      testResult({ lcp: { scoreDisplayMode: "error", numericValue: 9 } }),
    ],
    ["not a number", testResult({ lcp: {} })],
    ["negative", testResult({ lcp: { numericValue: -1 } })],
  ])("is null when %s", (_, result) => {
    expect(measured(result, "lcp")).toBeNull();
  });
});

describe("display", () => {
  it.each([
    [800, "0.8 s"],
    [2500, "2.5 s"],
    [2549, "2.6 s"],
    [4820.5, "4.9 s"],
    [17100, "17.1 s"],
  ])("%f ms reads %s, never under the real value", (ms, text) => {
    expect(seconds(ms)).toBe(text);
  });

  it.each([
    [0, "0"],
    [0.07, "0.07"],
    [0.1, "0.1"],
    [0.1004, "0.101"],
    [0.0031, "0.004"],
  ])("layout shift %f reads %s", (value, text) => {
    expect(shift(value)).toBe(text);
  });
});
