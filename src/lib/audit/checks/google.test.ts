import { describe, expect, it } from "vitest";
import { allChecks } from "./index";
import { googleChecks } from "./google";

describe("googleChecks", () => {
  it("never shares an id with each other or with our own checks", () => {
    const ids = [...allChecks, ...googleChecks].map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("are all marked as coming from Google Lighthouse", () => {
    expect(googleChecks.every((c) => c.source === "lighthouse")).toBe(true);
  });

  it("cover the checks the home page promises from Google", () => {
    expect(googleChecks.map((c) => c.id)).toEqual([
      "load-time",
      "layout-stability",
      "colour-contrast",
      "google-seo",
    ]);
  });
});
