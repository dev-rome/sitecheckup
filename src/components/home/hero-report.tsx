import Link from "next/link";
import type { CSSProperties } from "react";
import { HeroFixes } from "@/components/home/hero-fixes";
import { HeroRevenue } from "@/components/home/hero-revenue";
import { GradeRing } from "@/components/report/grade-ring";
import { DomainName } from "@/components/ui/domain-name";
import { TiltCard } from "@/components/ui/tilt-card";
import { sampleReport } from "@/data/sample-report";

/**
 * The hero visual: the sample report as one card that flies in, gets "scanned",
 * fills its grade ring and ticks in its fixes. Layers, outside in: scroll
 * parallax (CSS) → hover tilt (client) → the card and its entrance.
 */
export function HeroReport() {
  const { site, score, summary, revenue, topFixes } = sampleReport;

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="relative hero-parallax pt-6 perspective-distant">
        <p className="absolute top-0 left-2 z-10 animate-drop-in rounded-xl bg-trust px-3.5 py-2.5 text-sm font-semibold text-white shadow-xl shadow-black/30 sm:-left-6">
          ✓ Checked in 18 seconds
        </p>
        <TiltCard>
          <figure
            className="relative flex animate-fly-in flex-col gap-5 overflow-hidden rounded-3xl bg-white p-6 text-ink shadow-2xl shadow-black/35 sm:gap-6 sm:p-8"
            style={{ "--ring-delay": "1.5s" } as CSSProperties}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-sweep bg-linear-to-r from-transparent via-trust-on-ink/45 to-transparent"
            />
            <figcaption className="text-xs font-semibold tracking-wider text-muted uppercase">
              Sample report · fictional business
            </figcaption>
            <div className="flex items-center gap-4 sm:gap-5">
              <GradeRing score={score} size="compact" />
              <div className="flex min-w-0 flex-col gap-1">
                <p className="font-display text-lg font-bold sm:text-xl">
                  <DomainName domain={site} />
                </p>
                <p className="text-sm leading-relaxed text-muted">{summary}</p>
              </div>
            </div>
            <HeroRevenue low={revenue.low} high={revenue.high} />
            <HeroFixes fixes={topFixes} />
          </figure>
        </TiltCard>
      </div>

      <Link
        href="/report"
        className="group flex min-h-11 items-center gap-1.5 self-center font-semibold text-trust-on-ink transition-colors duration-200 hover:text-white"
      >
        See the full sample report
        <span
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:translate-x-1"
        >
          →
        </span>
      </Link>
    </div>
  );
}
