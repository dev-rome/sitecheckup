import type { ReactNode } from "react";
import { PAGE_CONTAINER } from "@/lib/constants/layout";

interface SectionProps {
  id: string;
  /** id of the section's heading, for aria-labelledby. */
  labelledBy: string;
  children: ReactNode;
}

/**
 * A full-width white band with the shared gutters and generous vertical space
 * (80px on phones, 128px on desktop).
 */
export function Section({ id, labelledBy, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className="scroll-mt-4 bg-white"
    >
      <div
        className={`${PAGE_CONTAINER} flex flex-col gap-12 py-20 lg:gap-16 lg:py-32`}
      >
        {children}
      </div>
    </section>
  );
}
