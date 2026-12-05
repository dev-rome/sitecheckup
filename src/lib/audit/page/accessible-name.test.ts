import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { MAX_NAME_LENGTH, accessibleName } from "./accessible-name";

/** The name of the first element matching `selector` in `body`. */
function nameOf(body: string, selector = "#x") {
  const page = testPage(`<body>${body}</body>`);
  return accessibleName(page, page.$(selector).first());
}

describe("accessibleName", () => {
  it("takes aria-labelledby first, then aria-label", () => {
    expect(
      nameOf(
        '<span id="a">Call</span><span id="b">us</span><a id="x" href="/" aria-labelledby="a b" aria-label="Phone">Tel</a>',
      ),
    ).toBe("Call us");
    expect(nameOf('<a id="x" href="/" aria-label="Phone">Tel</a>')).toBe(
      "Phone",
    );
  });

  it("reads a link's words, including the alt of an image inside", () => {
    expect(
      nameOf('<a id="x" href="/">Book <img src="a.png" alt="a repair"></a>'),
    ).toBe("Book a repair");
  });

  it("leaves out hidden words", () => {
    expect(
      nameOf('<button id="x"><span aria-hidden="true">→</span> Next</button>'),
    ).toBe("Next");
  });

  it("falls back to title", () => {
    expect(nameOf('<a id="x" href="/" title="Facebook"></a>')).toBe("Facebook");
  });

  it("names an image by its alt, and by title only with no alt", () => {
    expect(nameOf('<img id="x" src="a.png" alt="Joe" title="Hi">')).toBe("Joe");
    expect(nameOf('<img id="x" src="a.png" title="Joe">')).toBe("Joe");
    expect(nameOf('<img id="x" src="a.png" alt="" title="Joe">')).toBe("");
  });

  it("names a field by its label, then title, then placeholder", () => {
    expect(
      nameOf('<label for="x">Email</label><input id="x" placeholder="you@">'),
    ).toBe("Email");
    expect(nameOf('<label>Name <input id="x"></label>')).toBe("Name");
    expect(nameOf('<input id="x" title="Phone" placeholder="555">')).toBe(
      "Phone",
    );
    expect(nameOf('<input id="x" placeholder="Email">')).toBe("Email");
  });

  it("names a button input by its value, or Submit when it has none", () => {
    expect(nameOf('<input id="x" type="submit" value="Send">')).toBe("Send");
    expect(nameOf('<input id="x" type="submit">')).toBe("Submit");
    expect(nameOf('<input id="x" type="button">')).toBe("");
  });

  it("is empty when there's nothing to go on", () => {
    expect(nameOf('<a id="x" href="/"><svg></svg></a>')).toBe("");
  });

  it("cuts a long name", () => {
    const name = nameOf(`<a id="x" href="/">${"word ".repeat(40)}</a>`);
    expect(name.length).toBe(MAX_NAME_LENGTH);
    expect(name.endsWith("…")).toBe(true);
  });
});
