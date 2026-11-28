import Link from "next/link";
import type { ComponentProps } from "react";

const VARIANTS = {
  primary: "bg-trust font-semibold text-white hover:bg-trust-dark",
  outline:
    "border-2 border-trust font-semibold text-trust hover:text-trust-dark",
  dark: "bg-ink font-medium text-white hover:bg-ink-soft",
  onDark: "bg-trust-on-ink font-bold text-ink",
} as const;

const SIZES = {
  md: "min-h-11 px-3 text-sm sm:px-4 sm:text-base",
  lg: "min-h-13 px-6",
} as const;

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  /** Adds the hover lift (brief: buttons lift on hover). */
  lift?: boolean;
};

/** A link styled as a button. Use for navigation; use <button> for actions. */
export function ButtonLink({
  variant = "primary",
  size = "md",
  lift = false,
  className = "",
  ...props
}: ButtonLinkProps) {
  const classes = [
    "inline-flex items-center justify-center rounded-lg transition-colors duration-200 ease-soft",
    VARIANTS[variant],
    SIZES[size],
    lift ? "lift" : "",
    className,
  ].join(" ");

  return <Link className={classes} {...props} />;
}
