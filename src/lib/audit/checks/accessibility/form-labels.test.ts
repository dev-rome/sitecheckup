import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { formLabels } from "./form-labels";

const run = (body: string) => formLabels.run(testPage(`<body>${body}</body>`));

describe("form-labels", () => {
  it.each([
    '<label for="e">Your email</label><input id="e" type="email">',
    '<label>Your name <input name="n"></label>',
    '<input aria-label="Search">',
    '<span id="z">ZIP code</span><input aria-labelledby="z">',
    '<input title="Phone">',
    '<input type="hidden" name="token"><input type="submit" value="Send">',
    '<label for="s">Service</label><select id="s"><option>Leak</option></select>',
  ])("passes %s", (field) => {
    expect(run(field).status).toBe("passed");
  });

  it("doesn't accept a placeholder as a label", () => {
    expect(
      run('<input type="email" name="email" placeholder="Email">'),
    ).toMatchObject({
      status: "warning",
      title: "A form field has no label",
      details: "No label: email field “email”.",
    });
  });

  it("doesn't count a dropdown's own options as its label", () => {
    expect(
      run(
        "<label><select name=service><option>Choose</option></select></label>",
      ).status,
    ).toBe("warning");
  });

  it("doesn't accept a label pointing at something else, or an empty one", () => {
    expect(
      run(
        '<label for="other">Email</label><input id="e"><label for="t"></label><textarea id="t"></textarea>',
      ),
    ).toMatchObject({
      title: "2 form fields have no label",
    });
  });

  it("says when there are no form fields", () => {
    expect(run(`<p>${"Plumbing. ".repeat(30)}</p>`)).toMatchObject({
      details: "There are no form fields on the page.",
    });
  });
});
