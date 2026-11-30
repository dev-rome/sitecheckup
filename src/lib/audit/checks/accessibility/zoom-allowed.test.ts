import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { zoomAllowed } from "./zoom-allowed";

const run = (content?: string) =>
  zoomAllowed.run(
    testPage(
      content === undefined
        ? "<p>x</p>"
        : `<meta name="viewport" content="${content}"><p>x</p>`,
    ),
  );

describe("zoom-allowed", () => {
  it.each([
    undefined,
    "width=device-width, initial-scale=1",
    "width=device-width, maximum-scale=5",
    "width=device-width, maximum-scale=2",
    "width=device-width, user-scalable=yes",
  ])("passes %s", (content) => {
    expect(run(content).status).toBe("passed");
  });

  it.each([
    ["width=device-width, user-scalable=no", "user-scalable=no"],
    ["width=device-width, user-scalable=0", "user-scalable=no"],
    ["width=device-width, maximum-scale=1", "maximum-scale=1"],
    ["width=device-width, maximum-scale=1.5", "maximum-scale=1.5"],
  ])("flags %s", (content, evidence) => {
    expect(run(content)).toMatchObject({
      status: "serious",
      details: expect.stringContaining(evidence),
    });
  });
});
