import type { Check } from "@/lib/audit/checks/check";

/** A language tag like "en", "en-US" or "zh-Hant" (BCP 47 shape). */
const LANGUAGE_TAG = /^[a-z]{2,3}(-[a-z0-9]{2,8})*$/i;

/**
 * Does the page say what language it's in (WCAG 3.1.1)? Screen readers use
 * `<html lang>` to pick the right voice and pronunciation.
 */
export const pageLanguage: Check = {
  id: "page-language",
  name: "Page language is set",
  category: "accessibility",
  source: "our-check",
  run(page) {
    const lang = page.$("html").attr("lang")?.trim();
    if (lang && LANGUAGE_TAG.test(lang)) {
      return {
        status: "passed",
        title: "Page language is set",
        details: `<html lang="${lang}">.`,
      };
    }
    return {
      status: "serious",
      title: lang ? "Page language isn’t valid" : "Page language isn’t set",
      meaning:
        "Screen readers may read your page in the wrong accent or language.",
      fix: "Set the page’s language on its <html> tag.",
      details: lang
        ? `Found lang="${lang}", which isn’t a language code. Use one like <html lang="en">.`
        : 'The <html> tag has no lang attribute. Add one, like <html lang="en">.',
    };
  },
};
