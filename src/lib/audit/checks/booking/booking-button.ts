import { cannotTell, type Check } from "@/lib/audit/checks/check";
import { elementText } from "@/lib/audit/page/element-text";

/** Words that mean "start booking", matched as whole words ("Facebook" doesn't count). */
const BOOKING_WORDS =
  /\b(book(ing)?|schedule|appointments?|reserve|reservations?|(free|get an?|request an?)\s+(quote|estimate)|quotes?|estimates?|order online)\b/i;

/** Online booking tools a button might link to. */
const BOOKING_HOSTS = [
  "calendly.com",
  "acuityscheduling.com",
  "square.site",
  "squareup.com",
  "setmore.com",
  "booksy.com",
  "vagaro.com",
  "fresha.com",
  "schedulicity.com",
  "housecallpro.com",
  "getjobber.com",
  "clienthub.getjobber.com",
  "opentable.com",
  "resy.com",
  "zocdoc.com",
  "simplybook.me",
  "mindbodyonline.com",
];

const CLICKABLE =
  'a[href], button, input[type="submit"], input[type="button"], [role="button"]';

function hostOf(href: string | undefined): string {
  try {
    return href ? new URL(href).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}

/**
 * Is there an obvious way to book or ask for a quote on the home page? Looks
 * at what each link and button says (including image alt text and labels) and
 * where it points, and lists what it found as evidence.
 */
export const bookingButton: Check = {
  id: "booking-button",
  name: "Booking or quote button",
  category: "booking",
  source: "our-check",
  run(page) {
    const clickables = page
      .$(CLICKABLE)
      .toArray()
      .map((node) => page.$(node));
    const found = clickables.flatMap((el) => {
      const words = elementText(el);
      const host = hostOf(el.prop("href"));
      const tool = BOOKING_HOSTS.find(
        (h) => host === h || host.endsWith(`.${h}`),
      );
      if (BOOKING_WORDS.test(words)) return [`“${words.slice(0, 60)}”`];
      if (tool) return [`a link to ${tool}`];
      return [];
    });

    if (found.length > 0) {
      return {
        status: "passed",
        title: "Has a booking or quote button",
        details: `Found ${[...new Set(found)].slice(0, 3).join(", ")}.`,
      };
    }
    if (page.scriptBuilt) {
      return cannotTell(
        "This page shows its buttons using scripts, which we don’t run.",
      );
    }
    return {
      status: "serious",
      title: "No booking or quote button",
      meaning:
        "Visitors who are ready to hire you have nowhere obvious to click.",
      fix: "Add a “Book now” or “Get a free quote” button near the top of the home page.",
      details:
        clickables.length === 0
          ? "The page has no links or buttons at all."
          : `None of the ${clickables.length} links and buttons on the page mention booking, scheduling, appointments, reservations, quotes or estimates, or link to an online booking tool.`,
    };
  },
};
