import type { Check } from "@/lib/audit/checks/check";
import { copyrightYear } from "@/lib/audit/checks/trust/copyright-year";
import { openingHours } from "@/lib/audit/checks/trust/opening-hours";
import { secureConnection } from "@/lib/audit/checks/trust/secure-connection";

/** Our trust checks that read the page (working links come next). */
export const trustChecks: Check[] = [
  secureConnection,
  openingHours,
  copyrightYear,
];
