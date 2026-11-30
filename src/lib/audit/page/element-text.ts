import type { CheerioAPI } from "cheerio";

/** A selection from the page, e.g. `page.$("a")`. */
export type Selection = ReturnType<CheerioAPI>;

/**
 * What a visitor (or screen reader) would read on a link or button: its text,
 * plus `aria-label`, `title`, `value` and the `alt` of any image inside, so a
 * button that's really a picture of the words "Book now" still counts. Labels
 * often repeat the visible words, so each thing is said once.
 */
export function elementText(el: Selection): string {
  const imageAlts = el
    .find("img[alt]")
    .toArray()
    .map((img) => (img as { attribs?: Record<string, string> }).attribs?.alt);
  const sources = [
    el.text(),
    el.attr("aria-label"),
    el.attr("title"),
    el.attr("value"),
    ...imageAlts,
  ];
  const parts: string[] = [];
  for (const raw of sources) {
    const part = (raw ?? "").replace(/\s+/g, " ").trim();
    const said = parts.join(" ").toLowerCase();
    if (part && !said.includes(part.toLowerCase())) parts.push(part);
  }
  return parts.join(" ");
}
