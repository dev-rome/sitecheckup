import { describe, expect, it } from "vitest";
import type { SpokenItem } from "@/lib/report";
import { screenReaderSummary } from "./screen-reader-summary";

const heading: SpokenItem = {
  role: "heading",
  level: 1,
  says: "Heading level 1, Joe’s Plumbing",
};
const badImage: SpokenItem = {
  role: "image",
  says: "Image",
  problem: "No description.",
};

describe("screenReaderSummary", () => {
  it("counts the problems among the things listed", () => {
    expect(
      screenReaderSummary({ items: [heading, badImage, badImage], more: 4 }),
    ).toEqual({
      problems: 2,
      line: "2 of the 3 things listed would trip up a screen-reader user.",
    });
  });

  it("says so when nothing listed is a problem", () => {
    expect(screenReaderSummary({ items: [heading], more: 0 })).toEqual({
      problems: 0,
      line: "Nothing listed here would trip up a screen-reader user.",
    });
  });

  it("says so when there's nothing to announce", () => {
    expect(screenReaderSummary({ items: [], more: 0 }).line).toMatch(
      /didn’t find anything/,
    );
  });
});
