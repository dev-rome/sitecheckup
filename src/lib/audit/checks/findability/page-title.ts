import type { Check } from "@/lib/audit/checks/check";

/** About where Google cuts titles off (it measures pixels; ~60 characters). */
const MAX_TITLE = 60;

/** Titles that say nothing about the business. */
const GENERIC =
  /^(home( ?page)?|index|untitled( document)?|welcome|new page|my (site|website)|website)$/i;

/** Is there a clear page title, the blue link people see on Google? */
export const pageTitle: Check = {
  id: "page-title",
  name: "Page title",
  category: "findability",
  source: "our-check",
  run(page) {
    const title = page
      .$("head title")
      .first()
      .text()
      .replace(/\s+/g, " ")
      .trim();
    if (!title) {
      return {
        status: "serious",
        title: "No page title",
        meaning:
          "Google shows your web address or invents a title, so your link looks unfinished.",
        fix: "Add a title that says who you are and what you do, like “Joe’s Plumbing · Emergency plumber in Springfield”.",
        details: "The page has no <title>, or it’s empty.",
      };
    }
    if (GENERIC.test(title)) {
      return {
        status: "warning",
        title: "Page title doesn’t say what you do",
        meaning: `“${title}” doesn’t tell searchers your business name or what you offer.`,
        fix: "Change the title to your business name and main service.",
        details: `<title>${title}</title>`,
      };
    }
    if (title.length > MAX_TITLE) {
      return {
        status: "warning",
        title: "Page title is too long for Google",
        meaning: "Google cuts it off with “…”, so the end of it won’t be seen.",
        fix: `Keep the title under about ${MAX_TITLE} characters, with the most important words first.`,
        details: `${title.length} characters: “${title}”.`,
      };
    }
    return {
      status: "passed",
      title: "Clear page title on Google",
      details: `“${title}”.`,
    };
  },
};
