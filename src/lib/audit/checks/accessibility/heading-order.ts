import { cannotTell, type Check } from "@/lib/audit/checks/check";
import { isHidden } from "@/lib/audit/page/hidden";

/** The level of an `<h1>`–`<h6>`, or of an element with role="heading". */
function levelOf(tag: string, ariaLevel: string | undefined): number {
  const fromTag = /^h([1-6])$/.exec(tag)?.[1];
  return Number(fromTag ?? ariaLevel ?? 2);
}

/**
 * Do the headings form a usable outline? Many screen reader users move around
 * a page by headings, so there should be a main heading (h1) and levels
 * shouldn't skip going down (an h2 followed straight by an h4).
 */
export const headingOrder: Check = {
  id: "heading-order",
  name: "Headings are in order",
  category: "accessibility",
  source: "our-check",
  run(page) {
    const headings = page
      .$('h1, h2, h3, h4, h5, h6, [role="heading"]')
      .toArray()
      .map((node) => page.$(node))
      .filter((h) => !isHidden(h) && h.text().trim() !== "")
      .map((h) => ({
        level: levelOf(
          (h.prop("tagName") ?? "").toLowerCase(),
          h.attr("aria-level"),
        ),
        text: h.text().replace(/\s+/g, " ").trim().slice(0, 40),
      }));

    if (headings.length === 0 && page.scriptBuilt) {
      return cannotTell(
        "This page shows its content using scripts, which we don’t run.",
      );
    }
    const skips = headings.flatMap((h, i) =>
      i > 0 && h.level > headings[i - 1].level + 1
        ? [`h${headings[i - 1].level} → h${h.level} (“${h.text}”)`]
        : [],
    );
    const hasMain = headings.some((h) => h.level === 1);

    if (hasMain && skips.length === 0) {
      return {
        status: "passed",
        title: "Headings are in order",
        details:
          headings.length === 1
            ? "One main heading."
            : `${headings.length} headings, starting with a main heading.`,
      };
    }
    return {
      status: "warning",
      title: hasMain ? "Heading levels skip" : "No main heading",
      meaning:
        "Screen reader users who jump between headings get a confusing outline of your page.",
      fix: hasMain
        ? "Use heading levels in order, without jumping from h2 to h4."
        : "Give the page one main heading (h1) that says what you do.",
      details: [
        hasMain
          ? ""
          : `No h1 among ${headings.length} heading${headings.length === 1 ? "" : "s"}.`,
        skips.length ? `Skipped levels: ${skips.slice(0, 3).join(", ")}.` : "",
      ]
        .filter(Boolean)
        .join(" "),
    };
  },
};
