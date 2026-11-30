import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { openingHours } from "./opening-hours";

const run = (body: string) =>
  openingHours.run(testPage(`<body>${body}</body>`));

describe("opening-hours", () => {
  it.each([
    "<p>Mon–Fri 8am–6pm</p>",
    "<p>Monday - Friday: 7:00 - 19:00</p>",
    "<table><tr><td>Saturday</td><td>9 a.m. – 1 p.m.</td></tr></table>",
    "<p>Open 24/7 for emergencies</p>",
    "<p>Open 24 hours</p>",
    "<p>By appointment only</p>",
    '<script type="application/ld+json">{"@type":"Plumber","openingHours":"Mo-Fr 08:00-18:00"}</script>',
  ])("passes %s", (html) => {
    expect(run(html).status).toBe("passed");
  });

  it("isn't fooled by a name like “Sunrise” near a time", () => {
    expect(
      run(
        `<p>Sunrise Plumbing was founded at 10am in 1998.</p><p>${"We fix leaks. ".repeat(20)}</p>`,
      ).status,
    ).toBe("warning");
  });

  it("words a miss as the home page only, and never as serious", () => {
    expect(run(`<p>${"We fix leaks. ".repeat(20)}</p>`)).toMatchObject({
      status: "warning",
      title: "No opening hours on the home page",
      details: expect.stringContaining("we don’t check other pages"),
    });
  });

  it("can't tell on a page built by scripts", () => {
    expect(
      run('<div id="root"></div><script src="/app.js"></script>').status,
    ).toBe("cannot-tell");
  });
});
