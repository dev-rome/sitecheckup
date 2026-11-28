import { ButtonLink } from "@/components/ui/button-link";
import { site } from "@/lib/constants/site";
import { PAGE_CONTAINER } from "@/lib/constants/layout";

export function AboutSection() {
  return (
    <section
      id="about"
      aria-label="About"
      className={`${PAGE_CONTAINER} flex scroll-mt-4 flex-col items-start gap-6 py-14 md:flex-row md:items-center md:justify-between`}
    >
      <p className="max-w-2xl leading-relaxed text-muted">
        Built by <strong className="text-ink">{site.ownerName}</strong>, a web
        developer who helps local businesses get more bookings from their
        websites. Every number in your report shows how it was worked out.
      </p>
      <ButtonLink href={site.bookingUrl} variant="outline" size="lg" lift>
        Book a free 15-minute call
      </ButtonLink>
    </section>
  );
}
