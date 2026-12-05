import { describe, expect, it } from "vitest";
import w3cBefore from "./fixtures/w3c-before.json";
import { PageSpeedResultError, readPageSpeedResult } from "./read-result";

const lighthouse = (extra: Record<string, unknown> = {}) => ({
  lighthouseResult: {
    lighthouseVersion: "12.8.2",
    fetchTime: "2026-12-01T18:00:00.000Z",
    finalDisplayedUrl: "https://pipepros.com/",
    runWarnings: ["The page redirected.", 3],
    categories: {
      performance: { score: 0.42 },
      accessibility: { score: 0.885 },
      seo: { score: null },
    },
    audits: {
      "largest-contentful-paint": {
        title: "Largest Contentful Paint",
        score: 0.31,
        scoreDisplayMode: "numeric",
        numericValue: 4820.5,
        displayValue: "4.8 s",
      },
      "color-contrast": {
        title: "Contrast",
        score: 0,
        scoreDisplayMode: "binary",
        details: { type: "table", items: [] },
      },
      broken: "not an audit",
    },
    ...extra,
  },
});

describe("readPageSpeedResult", () => {
  const result = readPageSpeedResult(lighthouse());

  it("turns category scores into 0–100, keeping unknown ones as null", () => {
    expect(result.scores).toEqual({
      performance: 42,
      accessibility: 89,
      seo: null,
    });
  });

  it("has no screenshot when Google sent none", () => {
    expect(result.screenshot).toBeNull();
  });

  it("keeps the phone screenshot Google sent", () => {
    const data = "data:image/jpeg;base64,/9j/4AAQ";
    const withShot = lighthouse();
    Object.assign(withShot.lighthouseResult.audits, {
      "final-screenshot": { details: { type: "screenshot", data } },
    });
    expect(readPageSpeedResult(withShot).screenshot).toBe(data);
  });

  it("keeps each audit's score, value and evidence", () => {
    expect(result.audits["largest-contentful-paint"]).toEqual({
      id: "largest-contentful-paint",
      title: "Largest Contentful Paint",
      score: 0.31,
      scoreDisplayMode: "numeric",
      numericValue: 4820.5,
      displayValue: "4.8 s",
    });
    expect(result.audits["color-contrast"].details).toEqual({
      type: "table",
      items: [],
    });
  });

  it("drops audits that aren't objects, and warnings that aren't text", () => {
    expect(result.audits.broken).toBeUndefined();
    expect(result.warnings).toEqual(["The page redirected."]);
  });

  it("records what Google tested and when", () => {
    expect(result.finalUrl).toBe("https://pipepros.com/");
    expect(result.fetchTime).toBe("2026-12-01T18:00:00.000Z");
    expect(result.lighthouseVersion).toBe("12.8.2");
  });

  it("refuses a run Lighthouse flagged as untrustworthy", () => {
    const flagged = lighthouse({
      runtimeError: { code: "NO_FCP", message: "No content painted" },
    });
    expect(() => readPageSpeedResult(flagged)).toThrow(
      "Google couldn’t test the page (NO_FCP).",
    );
  });

  it("refuses responses without the parts we rely on", () => {
    for (const body of [
      null,
      {},
      { lighthouseResult: [] },
      { lighthouseResult: { categories: {} } },
    ]) {
      expect(() => readPageSpeedResult(body)).toThrow(PageSpeedResultError);
    }
  });

  it("treats a score outside 0–1 as unknown, not as a number", () => {
    const odd = lighthouse({ categories: { performance: { score: 7 } } });
    expect(readPageSpeedResult(odd).scores.performance).toBeNull();
  });
});

describe("readPageSpeedResult on a real response", () => {
  // Google's test of the W3C's deliberately inaccessible demo page (trimmed).
  const result = readPageSpeedResult(w3cBefore);

  it("reads the scores Google gave", () => {
    expect(result.lighthouseVersion).toBe("13.6.0");
    expect(result.scores).toEqual({
      performance: 100,
      accessibility: 50,
      seo: 75,
    });
  });

  it("sees the failures the demo is built to have", () => {
    for (const id of ["color-contrast", "image-alt", "html-has-lang"]) {
      expect(result.audits[id].score).toBe(0);
    }
  });

  it("keeps speed measurements as numbers", () => {
    const lcp = result.audits["largest-contentful-paint"];
    expect(lcp.scoreDisplayMode).toBe("numeric");
    expect(typeof lcp.numericValue).toBe("number");
  });
});
