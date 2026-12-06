import { ButtonLink } from "@/components/ui/button-link";
import { site } from "@/lib/constants/site";

/** The navy offer at the end of the report, just before the navy footer. */
export function BookingCta() {
  return (
    <section
      aria-labelledby="book"
      className="flex animate-reveal flex-col items-start gap-6 rounded-3xl bg-ink p-7 text-white sm:p-10 md:flex-row md:items-center md:justify-between print:hidden"
    >
      <div className="flex max-w-2xl flex-col gap-2">
        <h2
          id="book"
          className="font-display text-2xl font-bold tracking-tight sm:text-3xl"
        >
          Want these fixed?
        </h2>
        <p className="text-lg leading-relaxed text-line-strong">
          I’m {site.ownerName}, a web developer for local businesses. Book a
          free 15-minute call and I’ll walk you through this report.
        </p>
      </div>
      <ButtonLink
        href={site.bookingUrl}
        variant="onDark"
        size="lg"
        lift
        className="flex-none"
      >
        Book a free call
      </ButtonLink>
    </section>
  );
}
