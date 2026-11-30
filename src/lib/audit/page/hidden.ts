import type { Selection } from "@/lib/audit/page/element-text";

/**
 * Utility classes that hide an element completely in the common CSS
 * frameworks (Tailwind, Bootstrap, Bulma, Foundation). We don't load
 * stylesheets, so these names are how we know. `sr-only` and
 * `visually-hidden` are left out on purpose: screen readers still read them.
 */
const HIDING_CLASSES = new Set([
  "hidden",
  "d-none",
  "is-hidden",
  "hide",
  "invisible",
]);

/** A class that shows the element again at some screen size, e.g. `md:block`, `d-lg-flex`. */
const SHOWN_AT_SOME_SIZE =
  /^((sm|md|lg|xl|2xl):(block|flex|grid|inline|inline-block|inline-flex|table|contents|visible)|d-(sm|md|lg|xl|xxl)-(block|flex|grid|inline|inline-block|inline-flex|table))$/;

function hiddenByClass(className: string): boolean {
  const classes = className.split(/\s+/).filter(Boolean);
  return (
    classes.some((c) => HIDING_CLASSES.has(c)) &&
    !classes.some((c) => SHOWN_AT_SOME_SIZE.test(c))
  );
}

/**
 * True when nobody can perceive the element: it (or a parent) is marked
 * `hidden` or `aria-hidden="true"`, styled `display:none`/`visibility:hidden`
 * inline, or given a framework hiding class (and not shown again at any screen
 * size). Accessibility checks skip these, as browsers and screen readers do.
 */
export function isHidden(el: Selection): boolean {
  return el
    .parents()
    .addBack()
    .toArray()
    .some((node) => {
      const attribs =
        (node as { attribs?: Record<string, string> }).attribs ?? {};
      const style = (attribs.style ?? "").replace(/\s+/g, "").toLowerCase();
      return (
        "hidden" in attribs ||
        attribs["aria-hidden"] === "true" ||
        style.includes("display:none") ||
        style.includes("visibility:hidden") ||
        hiddenByClass(attribs.class ?? "")
      );
    });
}
