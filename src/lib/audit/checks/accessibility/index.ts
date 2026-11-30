import { formLabels } from "@/lib/audit/checks/accessibility/form-labels";
import { headingOrder } from "@/lib/audit/checks/accessibility/heading-order";
import { imageAlt } from "@/lib/audit/checks/accessibility/image-alt";
import { pageLanguage } from "@/lib/audit/checks/accessibility/page-language";
import { zoomAllowed } from "@/lib/audit/checks/accessibility/zoom-allowed";
import type { Check } from "@/lib/audit/checks/check";

/** Our accessibility checks (colour contrast comes from Google in milestone 5). */
export const accessibilityChecks: Check[] = [
  imageAlt,
  formLabels,
  zoomAllowed,
  pageLanguage,
  headingOrder,
];
