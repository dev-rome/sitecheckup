import type { Check } from "@/lib/audit/checks/check";
import { LOCAL_BUSINESS_TYPES } from "@/lib/audit/checks/findability/local-business-types";
import {
  readStructuredData,
  typesOf,
  type SchemaItem,
} from "@/lib/audit/page/structured-data";

const hasValue = (value: unknown) =>
  typeof value === "string"
    ? value.trim() !== ""
    : value != null && typeof value === "object";

/** What a business item is missing from Google's required (name, address) and recommended (phone) fields. */
function missingFields(item: SchemaItem): string[] {
  return [
    hasValue(item.name) ? "" : "name",
    hasValue(item.address) ? "" : "address",
    hasValue(item.telephone) ? "" : "phone number",
  ].filter(Boolean);
}

/**
 * Has the page told Google its business details in a form it reads
 * (schema.org LocalBusiness or a subtype, as JSON-LD or microdata)? Google
 * needs at least a name and address; a phone number is recommended.
 */
export const businessDetails: Check = {
  id: "business-details",
  name: "Business details for Google",
  category: "findability",
  source: "our-check",
  run(page) {
    const { items, brokenBlocks } = readStructuredData(page);
    const business = items.find((item) =>
      typesOf(item).some((t) => LOCAL_BUSINESS_TYPES.has(t)),
    );
    const microdata = page
      .$("[itemtype]")
      .toArray()
      .some((el) =>
        LOCAL_BUSINESS_TYPES.has(
          (page.$(el).attr("itemtype") ?? "").split("/").pop() ?? "",
        ),
      );

    if (business) {
      const type = typesOf(business).find((t) => LOCAL_BUSINESS_TYPES.has(t));
      const missing = missingFields(business);
      const required = missing.filter((f) => f !== "phone number");
      if (required.length > 0) {
        return {
          status: "warning",
          title: "Business details for Google are incomplete",
          meaning:
            "Google can’t use them in local results without a name and address.",
          fix: `Add your business ${required.join(" and ")} to the business details.`,
          details: `Found ${type} details missing: ${missing.join(", ")}.`,
        };
      }
      return {
        status: "passed",
        title: "Google has your business details",
        details: `${type} details with a name and address${missing.length ? " (no phone number)" : " and phone number"}.`,
      };
    }
    if (microdata) {
      return {
        status: "passed",
        title: "Google has your business details",
        details: "Found in the page’s microdata.",
      };
    }
    return {
      status: "warning",
      title: brokenBlocks
        ? "Business details for Google are broken"
        : "No business details for Google on this page",
      meaning:
        "Google is less likely to show your hours, phone and location in search and maps.",
      fix: "Add LocalBusiness details (structured data) with your name, address and phone to the home page.",
      details: brokenBlocks
        ? `${brokenBlocks} structured-data block${brokenBlocks === 1 ? " has" : "s have"} broken JSON, so Google can’t read ${brokenBlocks === 1 ? "it" : "them"}.`
        : "No LocalBusiness structured data found.",
    };
  },
};
