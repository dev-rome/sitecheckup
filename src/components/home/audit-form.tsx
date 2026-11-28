import Form from "next/form";
import { FineTuneFields } from "@/components/home/fine-tune-fields";
import { GlobeIcon } from "@/components/ui/icons";
import { businessTypes } from "@/lib/constants/business-types";

/**
 * The hero's search-style audit form. One pill (website + button) from `sm`;
 * stacked field and button on phones. Business type is a real <select> styled
 * as inline text. `next/form` gives client-side navigation while this stays a
 * Server Component; milestone 6 wires it to the API with Zod validation.
 */
export function AuditForm() {
  return (
    <Form
      action="/check"
      className="flex max-w-xl animate-rise flex-col gap-3.5"
      style={{ animationDelay: "0.75s" }}
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:bg-white sm:py-2 sm:pr-2 sm:pl-5 sm:shadow-2xl sm:shadow-black/25">
        <GlobeIcon size={20} className="hidden flex-none text-field sm:block" />
        <label htmlFor="site" className="sr-only">
          Your website
        </label>
        <input
          id="site"
          name="url"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="yourwebsite.com"
          className="min-h-14 w-full min-w-0 rounded-full bg-white px-5 text-lg text-ink placeholder:text-muted sm:min-h-12 sm:flex-1 sm:rounded-none sm:bg-transparent sm:px-1"
        />
        <button
          type="submit"
          className="inline-flex min-h-14 lift cursor-pointer items-center justify-center gap-2 rounded-full bg-trust px-7 text-lg font-semibold whitespace-nowrap text-white transition-colors duration-200 hover:bg-trust-dark sm:min-h-13"
        >
          Check my site{" "}
          <span aria-hidden="true" className="animate-nudge">
            →
          </span>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm text-line-strong sm:justify-start sm:pl-5 sm:text-base">
        <label className="flex min-h-11 max-w-full min-w-0 items-center gap-1.5">
          Business type:
          <select
            name="type"
            defaultValue={businessTypes[0].id}
            className="field-sizing-content max-w-full min-w-0 cursor-pointer appearance-none bg-transparent font-semibold text-white underline decoration-trust-on-ink decoration-dashed underline-offset-4"
          >
            {businessTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.label}
              </option>
            ))}
          </select>
          <span aria-hidden="true">▾</span>
        </label>
        <FineTuneFields />
      </div>
    </Form>
  );
}
