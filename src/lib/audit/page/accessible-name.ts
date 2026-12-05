import type { AuditPage } from "@/lib/audit/page/audit-page";
import type { Selection } from "@/lib/audit/page/element-text";

/** Names longer than this are cut, as the transcript only needs the gist. */
export const MAX_NAME_LENGTH = 80;

const clean = (text: string | undefined) =>
  (text ?? "").replace(/\s+/g, " ").trim();

const cut = (text: string) =>
  text.length > MAX_NAME_LENGTH
    ? `${text.slice(0, MAX_NAME_LENGTH - 1).trimEnd()}…`
    : text;

const FIELD_OR_HIDDEN =
  'input, select, textarea, script, style, svg, [hidden], [aria-hidden="true"]';

/** An element's words as a screen reader reads them: its text, plus the alt of any image inside. */
function contentText(page: AuditPage, el: Selection): string {
  const copy = el.clone();
  copy.find(FIELD_OR_HIDDEN).remove();
  copy.find("img[alt]").each((_, img) => {
    page.$(img).replaceWith(` ${page.$(img).attr("alt")} `);
  });
  return clean(copy.text());
}

function labelledBy(page: AuditPage, el: Selection): string {
  return clean(
    (el.attr("aria-labelledby") ?? "")
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => page.$(`[id="${id.replace(/"/g, "")}"]`).text())
      .join(" "),
  );
}

/** The text of the `<label>` for a field, by `for` or by wrapping it. */
function labelFor(page: AuditPage, field: Selection): string {
  const id = field.attr("id");
  const labels = [
    ...(id
      ? page.$("label").filter((_, l) => page.$(l).attr("for") === id)
      : []),
    ...field.closest("label"),
  ];
  return clean(labels.map((l) => contentText(page, page.$(l))).join(" "));
}

const BUTTON_INPUTS = new Set(["submit", "reset", "button"]);

/** The name steps for each kind of element, in the order the W3C's HTML mapping gives. */
function nameSteps(page: AuditPage, el: Selection): (() => string)[] {
  const tag = (el.prop("tagName") ?? "").toLowerCase();
  const type = (el.attr("type") ?? "").toLowerCase();
  const title = () => clean(el.attr("title"));

  if (tag === "img" || (tag === "input" && type === "image")) {
    // `title` only counts when there's no `alt` at all.
    return [
      () => clean(el.attr("alt")),
      () => (el.attr("alt") === undefined ? title() : ""),
    ];
  }
  if (tag === "input" && BUTTON_INPUTS.has(type)) {
    const fallback = { submit: "Submit", reset: "Reset" }[type] ?? "";
    return [
      () => clean(el.attr("value")),
      () => (el.attr("value") === undefined ? fallback : ""),
      title,
    ];
  }
  if (["input", "select", "textarea"].includes(tag)) {
    return [
      () => labelFor(page, el),
      title,
      () => clean(el.attr("placeholder")),
    ];
  }
  return [() => contentText(page, el), title];
}

/**
 * What a screen reader would call an element, worked out from the page's
 * HTML: `aria-labelledby`, then `aria-label`, then the element's own source
 * (alt text, its label, its words, a button's value), then `title`, and for a
 * field its placeholder as a last resort. Empty when it has no name.
 */
export function accessibleName(page: AuditPage, el: Selection): string {
  const steps = [
    () => labelledBy(page, el),
    () => clean(el.attr("aria-label")),
    ...nameSteps(page, el),
  ];
  for (const step of steps) {
    const name = step();
    if (name) return cut(name);
  }
  return "";
}
