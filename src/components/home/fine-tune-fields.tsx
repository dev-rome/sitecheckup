import { FormField } from "@/components/home/form-field";
import { businessTypes } from "@/lib/constants/business-types";

/** Optional visitors / job-value overrides, behind a "Fine-tune the estimate" toggle. */
export function FineTuneFields() {
  const defaults = businessTypes[0];

  return (
    <details>
      <summary className="flex min-h-11 cursor-pointer list-none items-center underline decoration-dashed underline-offset-4 [&::-webkit-details-marker]:hidden">
        Fine-tune the estimate
      </summary>
      <div className="mt-2 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2">
        <FormField
          id="visitors"
          name="visitors"
          label="Visitors per month"
          inputMode="numeric"
          placeholder={String(defaults.visitors)}
        />
        <FormField
          id="value"
          name="value"
          label="Average job value ($)"
          inputMode="numeric"
          placeholder={String(defaults.value)}
        />
      </div>
    </details>
  );
}
