import { cannotTell, type GoogleCheck } from "@/lib/audit/checks/check";
import { tableItems } from "@/lib/audit/pagespeed/audit-details";

const EXAMPLES = 3;

/**
 * axe's explanation for one failing element, e.g. "…insufficient color
 * contrast of 3.88 (foreground color: #41545d, background color: #a9b8bf,
 * …). Expected contrast ratio of 4.5:1".
 */
const EXPLANATION =
  /contrast of ([\d.]+) \(foreground color: (#[0-9a-f]+), background color: (#[0-9a-f]+)[\s\S]*?Expected contrast ratio of ([\d.]+):1/i;

/** One failing piece of text, in words a visitor can follow. */
function example(item: unknown): string | null {
  const node = (
    item as { node?: { nodeLabel?: unknown; explanation?: unknown } }
  )?.node;
  if (!node) return null;
  const label = typeof node.nodeLabel === "string" ? node.nodeLabel.trim() : "";
  const match =
    typeof node.explanation === "string"
      ? EXPLANATION.exec(node.explanation)
      : null;
  if (!match) return label ? `“${label}”` : null;
  const [, ratio, text, background, needed] = match;
  return `“${label || "Text"}”: ${ratio}:1, needs ${needed}:1 (${text} on ${background})`;
}

/**
 * Can people read the text? Lighthouse's colour contrast audit (axe, WCAG AA)
 * from Google's test, which sees the colours a browser really paints. We
 * don't apply stylesheets, so this is one we leave to Google.
 */
export const colourContrast: GoogleCheck = {
  id: "colour-contrast",
  name: "Text stands out from its background",
  category: "accessibility",
  source: "lighthouse",
  fromGoogle(result) {
    const audit = result.audits["color-contrast"];
    if (audit?.scoreDisplayMode === "notApplicable") {
      return {
        status: "passed",
        title: "Text is easy to read",
        details: "Google’s test found no text to check.",
      };
    }
    if (audit?.scoreDisplayMode !== "binary" || audit.score === null) {
      return cannotTell("Google’s test didn’t check colour contrast.");
    }
    if (audit.score === 1) {
      return {
        status: "passed",
        title: "Text is easy to read",
        details:
          "All text has enough contrast with its background (WCAG AA), on Google’s test.",
      };
    }

    const items = tableItems(audit.details);
    // The same text often fails in several places (a repeated menu label),
    // so examples are distinct while the count stays the real total.
    const examples = [...new Set(items.map(example).filter((d) => d !== null))];
    const shown = examples.slice(0, EXAMPLES).join("; ");
    const count =
      items.length === 1
        ? "1 piece of text fails"
        : `${items.length} pieces of text fail`;
    const lead = items.length > 1 ? `${count}, for example` : count;
    return {
      status: "warning",
      title: "Some text is hard to read",
      meaning:
        "Visitors with poor eyesight, or on a phone in sunlight, can’t make out text that’s too close in colour to its background.",
      fix: "Darken the text or lighten its background until each pair reaches the contrast it needs.",
      details: shown
        ? `${lead}: ${shown}.`
        : "Google’s test found text without enough contrast.",
    };
  },
};
