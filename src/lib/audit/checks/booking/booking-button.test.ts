import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { bookingButton } from "./booking-button";

const run = (body: string) =>
  bookingButton.run(testPage(`<body>${body}</body>`));
const filler = `<p>${"We fix leaks, clogs and water heaters. ".repeat(8)}</p>`;

describe("booking-button", () => {
  it.each([
    '<a href="/book">Book now</a>',
    '<a href="/contact">Get a free quote</a>',
    "<button>Schedule service</button>",
    '<a href="/appt">Request an appointment</a>',
    '<a href="/q">Free estimates</a>',
    '<input type="submit" value="Book online">',
    '<a href="/x" aria-label="Book a plumber"><svg></svg></a>',
    '<a href="/x"><img src="b.png" alt="Book now"></a>',
    '<a href="https://calendly.com/joes/visit">Pick a time</a>',
    '<a href="https://joes.square.site/">Choose a slot</a>',
  ])("passes with %s", (button) => {
    expect(run(button).status).toBe("passed");
  });

  it("shows what it found as evidence", () => {
    const result = run('<a href="/book">Book now</a>');
    expect(result.status === "passed" && result.details).toBe(
      "Found “Book now”.",
    );
  });

  it.each([
    '<a href="https://facebook.com/joes">Facebook</a>',
    '<a href="/about">About us</a>',
    '<a href="/contact">Contact</a>',
    "<p>Book now by calling us</p>",
  ])("doesn't count %s", (html) => {
    expect(run(html + filler).status).toBe("serious");
  });

  it("explains a missing button with the evidence", () => {
    const result = run(
      `<a href="/about">About</a><a href="/contact">Contact</a>${filler}`,
    );
    expect(result).toMatchObject({
      status: "serious",
      title: "No booking or quote button",
      details: expect.stringContaining("None of the 2 links and buttons"),
    });
  });

  it("says so plainly when the page has no links at all", () => {
    expect(run(filler)).toMatchObject({
      details: "The page has no links or buttons at all.",
    });
  });

  it("can't tell on a page built by scripts", () => {
    const result = bookingButton.run(
      testPage(
        '<body><div id="root"></div><script src="/app.js"></script></body>',
      ),
    );
    expect(result.status).toBe("cannot-tell");
  });
});
