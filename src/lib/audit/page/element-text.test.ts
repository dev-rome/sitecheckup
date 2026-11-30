import { describe, expect, it } from "vitest";
import { testPage } from "./test-page";
import { elementText } from "./element-text";

const textOf = (html: string) => {
  const page = testPage(`<body>${html}</body>`);
  return elementText(page.$("a, button, input").first());
};

describe("elementText", () => {
  it("reads visible text", () => {
    expect(textOf("<a href='/'>Book  now</a>")).toBe("Book now");
  });

  it("says repeated labels once", () => {
    expect(textOf("<a href='/' aria-label='Book Online'>Book Online</a>")).toBe(
      "Book Online",
    );
  });

  it("reads an icon button's label and an image's alt text", () => {
    expect(textOf("<a href='/' aria-label='Call us'><svg></svg></a>")).toBe(
      "Call us",
    );
    expect(textOf("<a href='/'><img src='b.png' alt='Get a quote'></a>")).toBe(
      "Get a quote",
    );
  });

  it("reads a submit button's value", () => {
    expect(textOf("<input type='submit' value='Request estimate'>")).toBe(
      "Request estimate",
    );
  });
});
