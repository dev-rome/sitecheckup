import type { ReactNode } from "react";

/** The h2 at the top of each report section below the cover. */
export function ReportHeading({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <h2
      id={id}
      className="animate-rise font-display text-2xl font-bold tracking-tight sm:text-3xl"
    >
      {children}
    </h2>
  );
}
