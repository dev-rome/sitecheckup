import { cannotTell, type Check } from "@/lib/audit/checks/check";
import type { Selection } from "@/lib/audit/page/element-text";
import { isHidden } from "@/lib/audit/page/hidden";
import type { AuditPage } from "@/lib/audit/page/audit-page";

/** Fields a visitor fills in (not hidden fields or buttons). */
export const FIELDS =
  'input:not([type="hidden" i]):not([type="submit" i]):not([type="button" i]):not([type="reset" i]):not([type="image" i]), select, textarea';

/** A label's own words, not the text of a field inside it (like dropdown options). */
function labelText(label: Selection): string {
  return label
    .clone()
    .find("input, select, textarea")
    .remove()
    .end()
    .text()
    .trim();
}

/**
 * Can a screen reader name this field (WCAG 1.3.1, 4.1.2)? From a `<label>`
 * (wrapping it or pointing at its id), `aria-label`, `aria-labelledby` or
 * `title`. A placeholder alone doesn't count: it vanishes as you type and
 * many screen readers skip it.
 */
export function hasName(page: AuditPage, field: Selection): boolean {
  const id = field.attr("id");
  const forLabel = id
    ? page.$("label").filter((_, l) => page.$(l).attr("for") === id)
    : page.$();
  const wrapping = field.closest("label");
  const labelledBy = (field.attr("aria-labelledby") ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .some(
      (ref) =>
        page
          .$(`[id="${ref.replace(/"/g, "")}"]`)
          .text()
          .trim() !== "",
    );
  return (
    labelText(forLabel) !== "" ||
    labelText(wrapping) !== "" ||
    labelledBy ||
    !!field.attr("aria-label")?.trim() ||
    !!field.attr("title")?.trim()
  );
}

function fieldName(field: Selection): string {
  const kind = field.is("select")
    ? "dropdown"
    : field.is("textarea")
      ? "text box"
      : `${field.attr("type") ?? "text"} field`;
  const hint = field.attr("name") ?? field.attr("placeholder");
  return hint ? `${kind} “${hint.slice(0, 30)}”` : kind;
}

export const formLabels: Check = {
  id: "form-labels",
  name: "Form fields are labelled",
  category: "accessibility",
  source: "our-check",
  run(page) {
    const fields = page
      .$(FIELDS)
      .toArray()
      .map((node) => page.$(node))
      .filter((field) => !isHidden(field));
    const unnamed = fields.filter((field) => !hasName(page, field));

    if (fields.length === 0 && page.scriptBuilt) {
      return cannotTell(
        "This page shows its content using scripts, which we don’t run.",
      );
    }
    if (unnamed.length === 0) {
      return {
        status: "passed",
        title: "Form fields have labels",
        details:
          fields.length === 0
            ? "There are no form fields on the page."
            : fields.length === 1
              ? "The one form field has a label."
              : `All ${fields.length} form fields have a label.`,
      };
    }
    const count = unnamed.length;
    return {
      status: "warning",
      title:
        count === 1
          ? "A form field has no label"
          : `${count} form fields have no label`,
      meaning:
        "Screen readers announce these fields as “edit text, blank”, so visitors can’t tell what to type.",
      fix: "Give each field a visible label, like “Your email”, linked to it.",
      details: `No label: ${unnamed.slice(0, 5).map(fieldName).join(", ")}${count > 5 ? ` and ${count - 5} more` : ""}.`,
    };
  },
};
