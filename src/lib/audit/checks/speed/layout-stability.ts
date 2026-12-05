import { cannotTell, type GoogleCheck } from "@/lib/audit/checks/check";
import {
  CLS_LIMITS,
  measured,
  shift,
  statusFor,
} from "@/lib/audit/checks/speed/core-web-vitals";

/**
 * Does the page jump around while it loads? Cumulative Layout Shift from
 * Google's lab test, against Google's own limits.
 */
export const layoutStability: GoogleCheck = {
  id: "layout-stability",
  name: "Page stays still while loading",
  category: "speed",
  source: "lighthouse",
  fromGoogle(result) {
    const cls = measured(result, "cumulative-layout-shift");
    if (cls === null) {
      return cannotTell(
        "Google’s test didn’t measure whether the page moves while loading.",
      );
    }
    const status = statusFor(cls, CLS_LIMITS);
    const details = `Layout shift score ${shift(cls)} on Google’s simulated phone test (Cumulative Layout Shift; good is ${CLS_LIMITS.good} or less).`;

    if (status === "passed") {
      return {
        status,
        title: "Page stays steady while loading",
        details,
      };
    }
    return {
      status,
      title: "Page jumps around while loading",
      meaning:
        "Buttons and text move as the page loads, so visitors tap the wrong thing or lose their place.",
      fix: "Give images and ads a fixed size, and don’t push content down after the page shows.",
      details,
    };
  },
};
