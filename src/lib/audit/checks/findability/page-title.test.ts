import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { pageTitle } from "./page-title";

const run = (head: string) =>
  pageTitle.run(testPage(`<head>${head}</head><body><p>x</p></body>`));

describe("page-title", () => {
  it("passes a clear title and quotes it", () => {
    expect(
      run("<title>Joe’s Plumbing · Springfield plumber</title>"),
    ).toMatchObject({
      status: "passed",
      details: "“Joe’s Plumbing · Springfield plumber”.",
    });
  });

  it.each(["", "<title></title>", "<title>   </title>"])(
    "flags a missing title %j",
    (head) => {
      expect(run(head)).toMatchObject({
        status: "serious",
        title: "No page title",
      });
    },
  );

  it.each(["Home", "Homepage", "Untitled Document", "Welcome"])(
    "flags the generic title %s",
    (t) => {
      expect(run(`<title>${t}</title>`)).toMatchObject({ status: "warning" });
    },
  );

  it("flags a title Google will cut off", () => {
    expect(run(`<title>${"Joe’s Plumbing ".repeat(6)}</title>`)).toMatchObject({
      title: "Page title is too long for Google",
    });
  });

  it("ignores a <title> inside an SVG in the body", () => {
    const page = testPage(
      "<head><title>Joe’s Plumbing</title></head><body><svg><title>Icon</title></svg></body>",
    );
    expect(pageTitle.run(page)).toMatchObject({ details: "“Joe’s Plumbing”." });
  });
});
