import { accessibilityChecks } from "@/lib/audit/checks/accessibility";
import { bookingChecks } from "@/lib/audit/checks/booking";
import type { AnyCheck } from "@/lib/audit/checks/check";
import { findabilityChecks } from "@/lib/audit/checks/findability";
import { trustChecks } from "@/lib/audit/checks/trust";

/** Every check we run, in report order. Network checks sit at the end of trust. */
export const allChecks: AnyCheck[] = [
  ...bookingChecks,
  ...accessibilityChecks,
  ...findabilityChecks,
  ...trustChecks,
];
