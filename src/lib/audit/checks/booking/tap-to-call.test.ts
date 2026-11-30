import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { tapToCall } from "./tap-to-call";

const run = (body: string) => tapToCall.run(testPage(`<body>${body}</body>`));

describe("tap-to-call", () => {
  it("passes when the number is a tel: link", () => {
    expect(run('<a href="tel:+15550142234">(555) 014-2234</a>').status).toBe(
      "passed",
    );
  });

  it("matches a link and text written differently", () => {
    expect(
      run('<p>Call 555.014.2234</p><a href="TEL:5550142234">Call us</a>')
        .status,
    ).toBe("passed");
  });

  it("passes with an icon-only call button", () => {
    expect(
      run('<a href="tel:+15550142234" aria-label="Call"><svg></svg></a>')
        .status,
    ).toBe("passed");
  });

  it("finds a number split across tags", () => {
    const result = run("<p>Call <span>(555)</span> <b>014-2234</b></p>");
    expect(result).toMatchObject({
      status: "warning",
      details: expect.stringContaining("(555) 014-2234"),
    });
  });

  it("lists every plain-text number, even if another is tappable", () => {
    const result = run(
      '<a href="tel:+15550142234">(555) 014-2234</a><footer>Emergencies: 555-999-1234</footer>',
    );
    expect(result).toMatchObject({
      status: "warning",
      title: "Phone number isn’t tap-to-call",
      meaning:
        "555-999-1234 is plain text, so phone users have to copy it to call you.",
    });
  });

  it("can't tell when there's no number to judge", () => {
    expect(run("<p>Email us at hello@joes.com</p>").status).toBe("cannot-tell");
  });

  it("ignores date ranges and long IDs", () => {
    expect(run("<p>© 2017-2026 · Licence #5550142234</p>").status).toBe(
      "cannot-tell",
    );
  });
});
