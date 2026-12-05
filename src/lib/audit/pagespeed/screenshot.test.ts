import { describe, expect, it } from "vitest";
import { MAX_SCREENSHOT_LENGTH, readScreenshot } from "./screenshot";

const withData = (data: unknown) => ({
  "final-screenshot": { details: { type: "screenshot", data } },
});

const JPEG = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

describe("readScreenshot", () => {
  it("keeps Google's phone screenshot", () => {
    expect(readScreenshot(withData(JPEG))).toBe(JPEG);
  });

  it.each([
    ["no screenshot audit", {}],
    ["no data", withData(undefined)],
    ["a web address", withData("https://example.com/shot.jpg")],
    ["another kind of file", withData("data:image/svg+xml;base64,PHN2Zz4=")],
    ["text that isn't base64", withData('data:image/jpeg;base64,"><script>')],
  ])("drops %s", (_name, audits) => {
    expect(readScreenshot(audits)).toBeNull();
  });

  it("drops a screenshot too big to send to the page", () => {
    const huge = `data:image/png;base64,${"A".repeat(MAX_SCREENSHOT_LENGTH)}`;
    expect(readScreenshot(withData(huge))).toBeNull();
  });
});
