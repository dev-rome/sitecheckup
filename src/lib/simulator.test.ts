import { describe, expect, it } from "vitest";
import { simulatorSource } from "./simulator";

const SHOT = "data:image/jpeg;base64,/9j/4AAQ";

describe("simulatorSource", () => {
  it("shows Joe's mock-up for the sample", () => {
    expect(simulatorSource({ sample: true, screenshot: null })).toEqual({
      kind: "sample",
    });
  });

  it("shows the site's screenshot for a real report", () => {
    expect(simulatorSource({ sample: false, screenshot: SHOT })).toEqual({
      kind: "screenshot",
      src: SHOT,
    });
  });

  it("says Google's test didn't run when it was skipped", () => {
    const source = simulatorSource({
      sample: false,
      screenshot: null,
      googleSkipped: "Google’s checks are busy right now.",
    });
    expect(source).toEqual({
      kind: "none",
      reason: expect.stringMatching(/didn’t run/),
    });
  });

  it("says no picture came when the test ran without one", () => {
    const source = simulatorSource({ sample: false, screenshot: null });
    expect(source).toEqual({
      kind: "none",
      reason: expect.stringMatching(/didn’t send a picture/),
    });
  });
});
