import type { ComponentProps } from "react";

/** Shared look for text inputs and selects on the audit form. */
export const fieldClass =
  "w-full min-h-12 rounded-lg border-2 border-field bg-white px-4 text-ink placeholder:text-muted";

type FormFieldProps = ComponentProps<"input"> & {
  id: string;
  label: string;
};

/**
 * A labelled text input. The label is always visible (no placeholder-as-label).
 * It sets no outer size or flex: the parent form decides layout.
 */
export function FormField({
  id,
  label,
  className = "",
  ...inputProps
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <input id={id} className={`${fieldClass} ${className}`} {...inputProps} />
    </div>
  );
}
