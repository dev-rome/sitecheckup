import Link from "next/link";
import type { ComponentProps } from "react";

const VARIANTS = {
  dark: "bg-ink font-medium text-white hover:bg-ink-soft",
  light:
    "bg-white font-medium text-ink ring-1 ring-line-strong hover:bg-ground",
  onDark: "bg-trust-on-ink font-bold text-ink",
} as const;

const SIZES = {
  md: "min-h-11 px-3 text-sm sm:px-4 sm:text-base",
  lg: "min-h-13 px-6",
} as const;

interface ButtonStyle {
  variant: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  /** Adds the hover lift (brief: buttons lift on hover). */
  lift?: boolean;
}

/** The button look, for a <button> that should match a ButtonLink. */
export function buttonClasses({
  variant,
  size = "md",
  lift = false,
}: ButtonStyle): string {
  return [
    "inline-flex items-center justify-center rounded-lg transition-colors duration-200 ease-soft",
    VARIANTS[variant],
    SIZES[size],
    lift ? "lift" : "",
  ].join(" ");
}

type ButtonLinkProps = ComponentProps<typeof Link> & ButtonStyle;

/** A link styled as a button. Use for navigation; use <button> for actions. */
export function ButtonLink({
  variant,
  size,
  lift,
  className = "",
  ...props
}: ButtonLinkProps) {
  const classes = `${buttonClasses({ variant, size, lift })} ${className}`;
  return <Link className={classes.trim()} {...props} />;
}
