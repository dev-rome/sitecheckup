import { InspectionRow } from "@/components/home/what-we-check/inspection-row";
import { InView } from "@/components/ui/in-view";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { TOTAL_CHECKS, checkCategories } from "@/data/home/check-categories";
import { delayStyle } from "@/lib/motion";

/** The scan band starts at 0.4s and takes 1.4s to cross all rows. */
const SCAN_START_S = 0.4;
const SCAN_PER_ROW_S = 1.4 / checkCategories.length;

export function WhatWeCheck() {
  return (
    <Section id="checks" labelledBy="checks-title" tone="tint">
      <InView className="flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <SectionHeading
            id="checks-title"
            eyebrow="What we check"
            title="Five things decide whether a visitor becomes a customer."
          />
          <p
            className="flex animate-rise items-baseline gap-2.5"
            style={delayStyle(0.16)}
          >
            <span className="font-display text-6xl leading-none font-bold text-trust lg:text-7xl">
              {TOTAL_CHECKS}
            </span>
            <span className="text-muted sm:text-lg">
              checks across {checkCategories.length} scores
            </span>
          </p>
        </div>

        <div
          className="relative animate-rise overflow-hidden rounded-3xl bg-white shadow-2xl shadow-ink/10"
          style={delayStyle(0.25)}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-scan-card"
          >
            <span className="absolute inset-x-0 bottom-0 h-16 border-b-2 border-trust bg-linear-to-b from-trust/0 to-trust/10" />
          </span>
          <ul>
            {checkCategories.map((category, i) => (
              <InspectionRow
                key={category.id}
                category={category}
                start={SCAN_START_S + (i + 0.4) * SCAN_PER_ROW_S}
              />
            ))}
          </ul>
        </div>
      </InView>
    </Section>
  );
}
