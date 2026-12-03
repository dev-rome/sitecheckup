import type { Check } from "@/lib/audit/checks/check";
import { businessDetails } from "@/lib/audit/checks/findability/business-details";
import { pageDescription } from "@/lib/audit/checks/findability/page-description";
import { pageTitle } from "@/lib/audit/checks/findability/page-title";

/** Our findability checks. Google's SEO checks come from its test (`googleChecks`). */
export const findabilityChecks: Check[] = [
  businessDetails,
  pageTitle,
  pageDescription,
];
