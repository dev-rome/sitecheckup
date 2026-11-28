import { ButtonLink } from "@/components/ui/button-link";
import { site } from "@/lib/constants/site";

export function BookingCta() {
  return (
    <section
      aria-labelledby="book"
      className="flex animate-reveal flex-col items-start gap-5 rounded-2xl bg-ink p-6 text-white sm:p-8 md:flex-row md:items-center md:justify-between"
    >
      <div className="flex max-w-2xl flex-col gap-1.5">
        <h2 id="book" className="font-display text-xl font-bold sm:text-2xl">
          Want these fixed?
        </h2>
        <p className="leading-normal text-line-strong">
          I’m {site.ownerName}, a web developer for local businesses. Book a
          free 15-minute call and I’ll walk you through this report.
        </p>
      </div>
      <ButtonLink href={site.bookingUrl} variant="onDark" size="lg" lift>
        Book a free call
      </ButtonLink>
    </section>
  );
}
