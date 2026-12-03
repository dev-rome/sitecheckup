import type { GoogleCheck } from "@/lib/audit/checks/check";
import { layoutStability } from "@/lib/audit/checks/speed/layout-stability";
import { loadTime } from "@/lib/audit/checks/speed/load-time";

/** The Speed checks, read from Google's simulated phone test, in report order. */
export const speedChecks: GoogleCheck[] = [loadTime, layoutStability];
