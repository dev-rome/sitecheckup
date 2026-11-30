import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { pageDescription } from "./page-description";

const run = (content?: string) =>
  pageDescription.run(
    testPage(
      content === undefined
        ? "<p>x</p>"
        : `<meta name="description" content="${content}"><p>x</p>`,
    ),
  );

describe("page-description", () => {
  it("passes a description of a sensible length", () => {
    expect(
      run("Emergency plumber in Springfield. Same-day repairs, free estimates.")
        .status,
    ).toBe("passed");
  });

  it.each([undefined, "", "   "])(
    "flags a missing description %j",
    (content) => {
      expect(run(content)).toMatchObject({
        status: "warning",
        title: "No description on Google",
      });
    },
  );

  it("flags a description Google will cut off", () => {
    expect(run("We fix leaks. ".repeat(15))).toMatchObject({
      title: "Description is too long for Google",
    });
  });
});
