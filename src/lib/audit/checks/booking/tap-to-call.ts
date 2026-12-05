import { cannotTell, type Check } from "@/lib/audit/checks/check";
import { findPhoneNumbers, phoneKey } from "@/lib/audit/page/phone-numbers";

/**
 * Can a phone visitor call with one tap? Every phone number written on the
 * page should also be a `tel:` link. A number that appears only as plain text
 * is listed as evidence; a page with no number at all can't be judged here.
 */
export const tapToCall: Check = {
  id: "tap-to-call",
  name: "Phone number is tap-to-call",
  category: "booking",
  source: "our-check",
  run(page) {
    const tappable = new Set(
      page
        .$('a[href^="tel:" i]')
        .toArray()
        .map((a) => phoneKey(page.$(a).attr("href") ?? "")),
    );
    const written = findPhoneNumbers(page.text);
    const plainOnly = written.filter((n) => !tappable.has(phoneKey(n)));

    if (written.length === 0 && tappable.size === 0) {
      return cannotTell(
        page.scriptBuilt
          ? "This page shows its content using scripts, which we don’t run."
          : "We didn’t see a phone number on the home page.",
      );
    }
    if (plainOnly.length === 0) {
      return {
        status: "passed",
        title: "Phone number is tap-to-call",
        details: `${tappable.size} tappable number${tappable.size === 1 ? "" : "s"} found.`,
      };
    }
    const list = plainOnly.slice(0, 3).join(", ");
    return {
      status: "warning",
      title: "Phone number isn’t tap-to-call",
      meaning: `${list} ${plainOnly.length === 1 ? "is" : "are"} plain text, so phone users have to copy ${plainOnly.length === 1 ? "it" : "them"} to call you.`,
      fix: "Turn each number into a link that dials on tap.",
      details: `Plain-text number${plainOnly.length === 1 ? "" : "s"}: ${list}. Wrap ${plainOnly.length === 1 ? "it" : "each"} in a link like <a href="tel:+1${phoneKey(plainOnly[0])}">.`,
    };
  },
};
