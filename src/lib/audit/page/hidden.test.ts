import { describe, expect, it } from "vitest";
import { isHidden } from "./hidden";
import { testPage } from "./test-page";

const hidden = (html: string) => {
  const page = testPage(`<body>${html}</body>`);
  return isHidden(page.$("#x"));
};

describe("isHidden", () => {
  it.each([
    '<img id="x" hidden>',
    '<img id="x" aria-hidden="true">',
    '<div aria-hidden="true"><img id="x"></div>',
    '<div style="display: none"><img id="x"></div>',
    '<img id="x" style="visibility:hidden">',
    '<input id="x" class="lead-id hidden">',
    '<div class="d-none"><img id="x"></div>',
    '<img id="x" class="is-hidden">',
  ])("treats %s as hidden", (html) => {
    expect(hidden(html)).toBe(true);
  });

  it.each([
    '<img id="x">',
    '<img id="x" aria-hidden="false">',
    '<div style="color:red"><img id="x"></div>',
  ])("treats %s as visible", (html) => {
    expect(hidden(html)).toBe(false);
  });
});
