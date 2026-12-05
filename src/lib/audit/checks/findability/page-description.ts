import type { Check } from "@/lib/audit/checks/check";

/** About where Google cuts descriptions off (~160 characters on desktop). */
const MAX_DESCRIPTION = 160;

/** Is there a description, the grey text under the link on Google? */
export const pageDescription: Check = {
  id: "page-description",
  name: "Search description",
  category: "findability",
  source: "our-check",
  run(page) {
    const description = (
      page.$('meta[name="description" i]').first().attr("content") ?? ""
    )
      .replace(/\s+/g, " ")
      .trim();
    if (!description) {
      return {
        status: "warning",
        title: "No description on Google",
        meaning:
          "Google picks a random bit of your page to show under your link instead.",
        fix: "Add a one- or two-sentence description that says what you do and where.",
        details: 'No <meta name="description"> found, or it’s empty.',
      };
    }
    if (description.length > MAX_DESCRIPTION) {
      return {
        status: "warning",
        title: "Description is too long for Google",
        meaning:
          "Google cuts it off, so the end of your message won’t be seen.",
        fix: `Keep it under about ${MAX_DESCRIPTION} characters.`,
        details: `${description.length} characters: “${description.slice(0, 80)}…”`,
      };
    }
    return {
      status: "passed",
      title: "Clear description on Google",
      details: `“${description}”.`,
    };
  },
};
