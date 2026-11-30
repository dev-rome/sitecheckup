import type { AnyCheck } from "@/lib/audit/checks/check";
import { copyrightYear } from "@/lib/audit/checks/trust/copyright-year";
import { openingHours } from "@/lib/audit/checks/trust/opening-hours";
import { secureConnection } from "@/lib/audit/checks/trust/secure-connection";
import { workingLinks } from "@/lib/audit/checks/trust/working-links";

/** Our trust checks. Working links visits other pages, so it runs last. */
export const trustChecks: AnyCheck[] = [
  secureConnection,
  openingHours,
  copyrightYear,
  workingLinks,
];
