import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { headingOrder } from "./heading-order";

const run = (body: string) =>
  headingOrder.run(testPage(`<body>${body}</body>`));

describe("heading-order", () => {
  it.each([
    "<h1>Joe’s</h1><h2>Services</h2><h3>Leaks</h3><h2>About</h2>",
    "<h1>Joe’s</h1><h2>A</h2><h3>B</h3><h4>C</h4><h2>D</h2>",
    '<div role="heading" aria-level="1">Joe’s</div><h2>Services</h2>',
    "<h1>Joe’s</h1><h1>Second h1 is allowed</h1>",
  ])("passes %s", (html) => {
    expect(run(html).status).toBe("passed");
  });

  it("flags a skipped level going down, naming it", () => {
    expect(run("<h1>Joe’s</h1><h2>Services</h2><h4>Leaks</h4>")).toMatchObject({
      status: "warning",
      title: "Heading levels skip",
      details: "Skipped levels: h2 → h4 (“Leaks”).",
    });
  });

  it("flags a page with no main heading", () => {
    expect(run("<h2>Services</h2><h3>Leaks</h3>")).toMatchObject({
      status: "warning",
      title: "No main heading",
      details: "No h1 among 2 headings.",
    });
  });

  it("ignores hidden and empty headings", () => {
    expect(
      run("<h1>Joe’s</h1><h3 hidden>Old</h3><h4></h4><h2>Services</h2>").status,
    ).toBe("passed");
  });

  it("treats role=heading with no level as level 2", () => {
    expect(
      run('<h1>Joe’s</h1><div role="heading">Services</div><h3>Leaks</h3>')
        .status,
    ).toBe("passed");
  });
});
