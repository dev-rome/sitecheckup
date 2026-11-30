import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { copyrightYear } from "./copyright-year";

// testPage checks pages as of 30 Nov 2026.
const run = (footer: string) =>
  copyrightYear.run(testPage(`<body><footer>${footer}</footer></body>`));

describe("copyright-year", () => {
  it.each([
    "© 2026 Joe’s Plumbing",
    "Copyright 2015–2026",
    "(c) 2025 Joe’s",
    "© Joe’s Plumbing 2026",
  ])("passes %s", (footer) => {
    expect(run(footer).status).toBe("passed");
  });

  it("flags an old year, naming it", () => {
    expect(run("© 2017 Joe’s Plumbing")).toMatchObject({
      status: "warning",
      title: "Copyright year says 2017",
    });
  });

  it("uses the end of a range", () => {
    expect(run("Copyright © 2010-2019")).toMatchObject({
      title: "Copyright year says 2019",
    });
  });

  it("isn't fooled by a phone number or other years", () => {
    expect(run("Founded 1998 · Call 555-201-7234").status).toBe("cannot-tell");
  });

  it("can't tell when a script fills the year in", () => {
    expect(
      run(
        '© <span id="year"></span> Joe’s<script>year.textContent=2026</script>',
      ).status,
    ).toBe("cannot-tell");
  });
});
