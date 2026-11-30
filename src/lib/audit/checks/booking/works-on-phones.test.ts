import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { worksOnPhones } from "./works-on-phones";

const run = (head: string, body = `<p>${"Joe’s Plumbing. ".repeat(20)}</p>`) =>
  worksOnPhones.run(testPage(`<head>${head}</head><body>${body}</body>`));

describe("works-on-phones", () => {
  it.each([
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="Viewport" content="width=device-width">',
    '<meta name="viewport" content="initial-scale=1; width=device-width">',
  ])("passes with %s", (meta) => {
    expect(run(meta).status).toBe("passed");
  });

  it("flags a missing viewport as serious, with the line to add", () => {
    expect(run("<title>Joe’s</title>")).toMatchObject({
      status: "serious",
      details: expect.stringContaining(
        'content="width=device-width, initial-scale=1"',
      ),
    });
  });

  it("flags a fixed pixel width", () => {
    expect(run('<meta name="viewport" content="width=1024">')).toMatchObject({
      status: "warning",
      meaning: expect.stringContaining("1024 pixels"),
    });
  });

  it("can't tell on a page built by scripts", () => {
    expect(
      run("", '<div id="root"></div><script src="/app.js"></script>').status,
    ).toBe("cannot-tell");
  });
});
