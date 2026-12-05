import { FormField } from "@/components/home/form-field";

const HINT_ID = "fine-tune-hint";

/**
 * Optional visitors / job-value overrides, behind a "Fine-tune the estimate"
 * toggle. Left blank, the check uses the business type's typical numbers.
 * `pattern` lets the browser stop a mistyped number before the page changes;
 * commas and a "$" are fine (see `amountFrom`).
 */
export function FineTuneFields() {
  return (
    <details>
      <summary className="summary-reset flex min-h-11 cursor-pointer items-center underline decoration-dashed underline-offset-4">
        Fine-tune the estimate
      </summary>
      <div className="mt-2 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2">
        <p id={HINT_ID} className="text-sm text-muted sm:col-span-2">
          Leave blank to use typical numbers for your business type.
        </p>
        <FormField
          id="visitors"
          name="visitors"
          label="Visitors per month"
          inputMode="numeric"
          pattern="[0-9][0-9,]*"
          title="A whole number, like 1,200"
          aria-describedby={HINT_ID}
        />
        <FormField
          id="value"
          name="value"
          label="Average job value ($)"
          inputMode="decimal"
          pattern="\$?[0-9][0-9,]*(\.[0-9]{1,2})?"
          title="An amount in dollars, like 450 or $1,250.50"
          aria-describedby={HINT_ID}
        />
      </div>
    </details>
  );
}
