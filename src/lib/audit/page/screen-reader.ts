import { FIELDS, hasName } from "@/lib/audit/checks/accessibility/form-labels";
import {
  isDescribed,
  isPresentational,
} from "@/lib/audit/checks/accessibility/image-alt";
import { accessibleName } from "@/lib/audit/page/accessible-name";
import type { AuditPage } from "@/lib/audit/page/audit-page";
import type { Selection } from "@/lib/audit/page/element-text";
import { isHidden } from "@/lib/audit/page/hidden";
import type { ScreenReaderView, SpokenItem } from "@/lib/report";

/** The list stops here; `more` says how many were left out. */
export const MAX_ITEMS = 80;

const HEADINGS = 'h1, h2, h3, h4, h5, h6, [role="heading"]';
const LANDMARKS =
  'header, footer, nav, main, aside, section, form, [role="banner"], [role="navigation"], [role="main"], [role="contentinfo"], [role="complementary"], [role="region"], [role="search"], [role="form"]';
const LINKS = 'a[href], [role="link"]';
const BUTTONS =
  'button, input[type="submit" i], input[type="button" i], input[type="reset" i], [role="button"]';
const IMAGES = 'img, input[type="image" i]';
const ANNOUNCED = [HEADINGS, LANDMARKS, LINKS, BUTTONS, IMAGES, FIELDS].join(
  ", ",
);

/** Inside these, a header or footer belongs to that part, not the page. */
const SECTIONING = "article, aside, main, nav, section";

const LANDMARK_LABELS: Record<string, string> = {
  banner: "Banner",
  navigation: "Navigation",
  main: "Main",
  contentinfo: "Content info",
  complementary: "Complementary",
  region: "Region",
  search: "Search",
  form: "Form",
};

const hasOwnName = (el: Selection) =>
  !!el.attr("aria-label")?.trim() || !!el.attr("aria-labelledby")?.trim();

/** The landmark an element is, if any, by the W3C's HTML mapping. */
function landmarkOf(el: Selection, tag: string, role: string): string | null {
  if (role) return role in LANDMARK_LABELS ? role : null;
  const inSection = el.parents(SECTIONING).length > 0;
  switch (tag) {
    case "header":
      return inSection ? null : "banner";
    case "footer":
      return inSection ? null : "contentinfo";
    case "nav":
      return "navigation";
    case "main":
      return "main";
    case "aside":
      return !inSection || hasOwnName(el) ? "complementary" : null;
    case "section":
      return hasOwnName(el) ? "region" : null;
    case "form":
      return hasOwnName(el) ? "form" : null;
    default:
      return null;
  }
}

function fieldKind(el: Selection, tag: string): string {
  const type = (el.attr("type") ?? "").toLowerCase();
  if (tag === "select") return "Combo box";
  if (type === "checkbox") return "Checkbox";
  if (type === "radio") return "Radio button";
  return "Edit text";
}

const said = (what: string, name: string) => (name ? `${what}, ${name}` : what);

/** What a screen reader announces for one element, or null when it says nothing. */
function announce(page: AuditPage, el: Selection): SpokenItem | null {
  const tag = (el.prop("tagName") ?? "").toLowerCase();
  const role = (el.attr("role") ?? "").trim().split(/\s+/)[0].toLowerCase();
  const name = () => accessibleName(page, el);

  if (el.is(HEADINGS)) {
    const level = Number(
      /^h([1-6])$/.exec(tag)?.[1] ?? el.attr("aria-level") ?? 2,
    );
    const text = name();
    return text
      ? { role: "heading", level, says: `Heading level ${level}, ${text}` }
      : null;
  }
  if (el.is(LANDMARKS)) {
    const landmark = landmarkOf(el, tag, role);
    if (!landmark) return null;
    const label = hasOwnName(el) ? name() : "";
    return {
      role: "landmark",
      says: said(`${LANDMARK_LABELS[landmark]} landmark`, label),
    };
  }
  if (el.is(IMAGES)) {
    if (isPresentational(el) || el.attr("alt")?.trim() === "") return null;
    if (!isDescribed(el)) {
      return {
        role: "image",
        says: "Image",
        problem:
          "No description, so a screen reader may read out the file name.",
      };
    }
    return { role: "image", says: said("Image", name()) };
  }
  if (el.is(FIELDS)) {
    const kind = fieldKind(el, tag);
    const text = name();
    if (hasName(page, el)) return { role: "field", says: said(kind, text) };
    return {
      role: "field",
      says: said(kind, text),
      problem: text
        ? "Only a placeholder, which disappears as you type."
        : "No label, so visitors can’t tell what it’s for.",
    };
  }
  const isLink = role ? role === "link" : el.is(LINKS);
  const what = isLink ? "Link" : "Button";
  const text = name();
  return text
    ? { role: isLink ? "link" : "button", says: `${what}, ${text}` }
    : {
        role: isLink ? "link" : "button",
        says: what,
        problem: isLink
          ? "No name, so a screen reader may read out the web address instead."
          : "No name, so a screen reader just says “button”.",
      };
}

/** True when a link or button around it already reads it out. */
const insideControl = (el: Selection) =>
  el.parents(`${LINKS}, ${BUTTONS}`).length > 0;

/**
 * The headings, landmarks, links, buttons, images and form fields a screen
 * reader announces, in page order: the parts its users jump between. Worked
 * out from the page's HTML, so it's close to, not exactly, what any one
 * screen reader says. Problems use the same rules as our image and form
 * checks. Null for a page built by scripts, whose content we can't see.
 */
export function readAloud(page: AuditPage): ScreenReaderView | null {
  if (page.scriptBuilt) return null;
  const items = page
    .$("body")
    .find(ANNOUNCED)
    .toArray()
    .map((node) => page.$(node))
    .filter((el) => !isHidden(el) && !insideControl(el))
    .map((el) => announce(page, el))
    .filter((item): item is SpokenItem => item !== null);
  return {
    items: items.slice(0, MAX_ITEMS),
    more: Math.max(0, items.length - MAX_ITEMS),
  };
}
