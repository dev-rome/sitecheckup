import { cannotTell, type Check } from "@/lib/audit/checks/check";
import { readStructuredData } from "@/lib/audit/page/structured-data";

/** Real day names and abbreviations only ("Sunrise" isn't Sunday). */
const DAY =
  "(mon(day)?|tue(s|sday)?|wed(nesday)?|thu(r|rs|rsday)?|fri(day)?|sat(urday)?|sun(day)?)\\b\\.?";
const TIME = "\\d{1,2}(:\\d{2})?\\s?(am|pm|a\\.m\\.|p\\.m\\.)|\\d{1,2}:\\d{2}";

/** A day followed closely by a time, e.g. "Mon–Fri 8am–6pm" or "Saturday: 9:00". */
const DAY_THEN_TIME = new RegExp(`\\b${DAY}[^.]{0,30}?(${TIME})`, "i");
/** Businesses that don't keep fixed hours say so like this. */
const ALWAYS_OR_BOOKED =
  /\b(24\/7|24 ?hours|open 24|always open|by appointment( only)?)\b/i;

/**
 * Are opening hours on the home page? Passes on hours in the business details
 * or written on the page, including "Open 24/7" and "By appointment". We only
 * look at the home page, so a miss is worded as exactly that, never as
 * "you don't show your hours", and it's never more than "worth fixing".
 */
export const openingHours: Check = {
  id: "opening-hours",
  name: "Opening hours shown",
  category: "trust",
  source: "our-check",
  run(page) {
    const inDetails = readStructuredData(page).items.some(
      (item) => item.openingHours || item.openingHoursSpecification,
    );
    if (inDetails) {
      return {
        status: "passed",
        title: "Opening hours are shown",
        details: "Found in the business details for Google.",
      };
    }
    const written =
      page.text.match(DAY_THEN_TIME) ?? page.text.match(ALWAYS_OR_BOOKED);
    if (written) {
      return {
        status: "passed",
        title: "Opening hours are shown",
        details: `Found “${written[0].trim()}”.`,
      };
    }
    if (page.scriptBuilt) {
      return cannotTell(
        "This page shows its content using scripts, which we don’t run.",
      );
    }
    return {
      status: "warning",
      title: "No opening hours on the home page",
      meaning:
        "Visitors who want to know when you’re open may call a competitor instead.",
      fix: "Show your hours on the home page, or link to them from it.",
      details:
        "We didn’t see opening hours on the home page (we don’t check other pages).",
    };
  },
};
