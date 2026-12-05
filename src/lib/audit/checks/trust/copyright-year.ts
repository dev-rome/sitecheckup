import { cannotTell, type Check } from "@/lib/audit/checks/check";

/** "© 2017", "Copyright 2015–2026 Joe’s", "(c) 2024", taking the last year of a range. */
const COPYRIGHT =
  /(?:©|\(c\)|\bcopyright\b)\D{0,20}?((?:19|20)\d{2})(?:\s*[-–—]\s*((?:19|20)\d{2}))?/gi;

/**
 * Does the footer's copyright year look current? An old year makes a site
 * look abandoned. Last year still passes (sites often update in the new year).
 * No year at all, or one filled in by a script, means we can't tell.
 */
export const copyrightYear: Check = {
  id: "copyright-year",
  name: "Copyright year is current",
  category: "trust",
  source: "our-check",
  run(page) {
    const years = [...page.text.matchAll(COPYRIGHT)].map((m) =>
      Number(m[2] ?? m[1]),
    );
    if (years.length === 0) {
      return cannotTell("We didn’t see a copyright year on the page.");
    }
    const year = Math.max(...years);
    const current = page.checkedAt.getFullYear();
    if (year >= current - 1) {
      return {
        status: "passed",
        title: "Copyright year is current",
        details: `Says ${year}.`,
      };
    }
    return {
      status: "warning",
      title: `Copyright year says ${year}`,
      meaning: "An old year makes visitors wonder if you’re still in business.",
      fix: "Update the year in the footer, or have it update itself.",
      details: `Found ${year}; it’s ${current}.`,
    };
  },
};
