import { AuditForm } from "@/components/home/audit-form";
import { HeroBadge } from "@/components/home/hero-badge";
import { HeroHeadline } from "@/components/home/hero-headline";
import { HeroReport } from "@/components/home/hero-report";
import { TrustPoints } from "@/components/home/trust-points";
import { PAGE_CONTAINER } from "@/lib/constants/layout";
import { delayStyle } from "@/lib/motion";

/** Navy "poster" hero: headline, search-style form, and the report card. */
export function Hero() {
  return (
    <section
      aria-label="Check your website"
      className="overflow-hidden bg-ink text-white"
    >
      <div
        className={`${PAGE_CONTAINER} grid items-center gap-14 pt-12 pb-20 lg:grid-cols-12 lg:gap-10 lg:pt-20 lg:pb-28`}
      >
        <div className="flex min-w-0 flex-col gap-7 text-center sm:text-left lg:col-span-7">
          <HeroBadge>Free website check for local businesses</HeroBadge>
          <HeroHeadline />
          <p
            className="max-w-xl animate-rise text-lg leading-relaxed text-line-strong sm:text-xl"
            style={delayStyle(0.6)}
          >
            A grade, the customers you may be losing each month, and the three
            fixes that matter most. In about 20 seconds.
          </p>
          <AuditForm />
          <TrustPoints />
        </div>
        <div className="lg:col-span-5">
          <HeroReport />
        </div>
      </div>
    </section>
  );
}
