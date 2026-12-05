import Form from "next/form";
import { AuditUrlField } from "@/components/home/audit-url-field";
import { FineTuneFields } from "@/components/home/fine-tune-fields";
import { businessTypes } from "@/lib/constants/business-types";
import { delayStyle } from "@/lib/motion";

/**
 * The hero's search-style audit form. One pill (website + button) from `sm`;
 * stacked field and button on phones. Business type is a real <select> styled
 * as inline text. `next/form` gives client-side navigation to `/check`, which
 * reads these fields from the address, while this stays a Server Component.
 */
export function AuditForm() {
  return (
    <Form
      action="/check"
      className="flex max-w-xl animate-rise flex-col gap-3.5"
      style={delayStyle(0.75)}
    >
      <AuditUrlField inputId="site" />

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
