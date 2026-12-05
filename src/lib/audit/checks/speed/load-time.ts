import { cannotTell, type GoogleCheck } from "@/lib/audit/checks/check";
import {
  LCP_LIMITS,
  measured,
  seconds,
  statusFor,
} from "@/lib/audit/checks/speed/core-web-vitals";

const ON_GOOGLES_TEST = "on Google’s simulated phone test";

/**
 * How long the page's main content takes to show on a phone: Largest
 * Contentful Paint from Google's lab test, against Google's own limits.
 */
export const loadTime: GoogleCheck = {
  id: "load-time",
  name: "Loads quickly on phones",
  category: "speed",
  source: "lighthouse",
  fromGoogle(result) {
    const lcp = measured(result, "largest-contentful-paint");
    if (lcp === null) {
      return cannotTell(
        "Google’s test didn’t measure how fast the page loads.",
      );
    }
    const status = statusFor(lcp, LCP_LIMITS);
    const details = `The main content showed after ${seconds(lcp)} ${ON_GOOGLES_TEST} (Largest Contentful Paint; good is ${seconds(LCP_LIMITS.good)} or less).`;

    if (status === "passed") {
      return {
        status,
        title: "Loads quickly on phones",
        details,
      };
    }
    return {
      status,
      title: `Takes ${seconds(lcp).replace(" s", " seconds")} to load on phones`,
      meaning:
        "Visitors on phones wait to see your page, and some give up and go back to Google before it shows.",
      fix: "Shrink and compress the biggest images, and cut scripts that load before the page shows.",
      details,
    };
  },
};
