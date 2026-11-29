import { GlobeIcon } from "@/components/ui/icons";

interface AuditUrlFieldProps {
  /** Unique per form: the hero and the final call both show this field. */
  inputId: string;
}

/** The search-style pill: website field and "Check my site". Stacks on phones. */
export function AuditUrlField({ inputId }: AuditUrlFieldProps) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:bg-white sm:py-2 sm:pr-2 sm:pl-5 sm:shadow-2xl sm:shadow-black/25">
      <GlobeIcon size={20} className="hidden flex-none text-field sm:block" />
      <label htmlFor={inputId} className="sr-only">
        Your website
      </label>
      <input
        id={inputId}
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
  );
}
