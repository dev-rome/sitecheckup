import Form from "next/form";
import Link from "next/link";
import { FormField, fieldClass } from "@/components/home/form-field";
import { businessTypes } from "@/lib/constants/business-types";

/**
 * The audit form. `next/form` gives client-side navigation on submit while this
 * stays a Server Component. Milestone 6 wires it to the API with Zod validation.
 */
export function AuditForm() {
  const defaults = businessTypes[0];

  return (
    <Form
      action="/check"
      className="flex max-w-150 animate-rise flex-col gap-4 rounded-2xl border border-line bg-white p-5 [animation-delay:240ms] sm:p-6"
    >
      <FormField
        id="site"
        name="url"
        label="Your website"
        inputMode="url"
        autoComplete="url"
        autoCapitalize="none"
        spellCheck={false}
        required
        placeholder="joesplumbing.com"
        className="min-h-13 text-lg"
      />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="type" className="text-sm font-semibold">
          Type of business
        </label>
        <select
          id="type"
          name="type"
          defaultValue={defaults.id}
          className={fieldClass}
        >
          {businessTypes.map((type) => (
            <option key={type.id} value={type.id}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <details className="text-base text-ink-soft">
        <summary className="flex min-h-11 cursor-pointer items-center font-medium">
          Fine-tune the estimate (optional)
        </summary>
        <div className="grid gap-3 pt-2 sm:grid-cols-2">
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

      <button
        type="submit"
        className="min-h-13.5 lift cursor-pointer rounded-lg bg-trust text-lg font-semibold text-white hover:bg-trust-dark"
      >
        Check my site
      </button>
      <p className="text-center text-sm text-muted">
        Free, no sign-up. Or{" "}
        <Link
          href="/report"
          className="text-trust underline hover:text-trust-dark"
        >
          see a sample report
        </Link>
        .
      </p>
    </Form>
  );
}
