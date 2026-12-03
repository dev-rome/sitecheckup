import { colourContrast } from "@/lib/audit/checks/accessibility/colour-contrast";
import type { GoogleCheck } from "@/lib/audit/checks/check";
import { googleSeo } from "@/lib/audit/checks/findability/google-seo";
import { speedChecks } from "@/lib/audit/checks/speed";

/** Every check read from Google's PageSpeed test, in report order. */
export const googleChecks: GoogleCheck[] = [
  ...speedChecks,
  colourContrast,
  googleSeo,
];
