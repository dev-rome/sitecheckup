import type { ReactNode } from "react";
import { PAGE_CONTAINER } from "@/lib/constants/layout";

const TONES = {
  white: "bg-white",
  tint: "bg-trust-light",
} as const;

interface SectionProps {
  id: string;
  /** id of the section's heading, for aria-labelledby. */
  labelledBy: string;
  tone?: keyof typeof TONES;
  children: ReactNode;
}

/**
 * A full-width band with the shared gutters and generous vertical space
 * (80px on phones, 128px on desktop).
 */
export function Section({
  id,
  labelledBy,
  tone = "white",
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={`scroll-mt-4 ${TONES[tone]}`}
    >
      <div
        className={`${PAGE_CONTAINER} flex flex-col gap-12 py-20 lg:gap-16 lg:py-32`}
      >
        {children}
      </div>
    </section>
  );
}
