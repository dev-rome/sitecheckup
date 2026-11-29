import Form from "next/form";
import Link from "next/link";
import { AuditUrlField } from "@/components/home/audit-url-field";
import { InView } from "@/components/ui/in-view";
import { PAGE_CONTAINER } from "@/lib/constants/layout";
import { site } from "@/lib/constants/site";

const LEAD = ["Your", "customers", "check", "your", "site."];
const HIGHLIGHT = "Check it first.";
const WORD_STAGGER_S = 0.07;
const TINT_AT_S = 0.1 + LEAD.length * WORD_STAGGER_S + 0.45;

/**
 * The page ends on navy like it starts: the headline rises word by word (the
 * last words tint, echoing the hero) and the address form repeats, so visitors
 * can check without scrolling back up. Runs straight into the navy footer.
 */
export function FinalCta() {
  return (
    <section aria-labelledby="final-title" className="bg-ink text-white">
      <InView
        className={`${PAGE_CONTAINER} flex flex-col items-center gap-6 pt-24 pb-20 text-center lg:pt-32 lg:pb-28`}
      >
        <p className="animate-rise text-sm font-semibold tracking-wider text-trust-on-ink uppercase">
          Free · No sign-up · About 20 seconds
        </p>
        <h2
          id="final-title"
          className="max-w-4xl font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl"
        >
          {LEAD.map((word, i) => (
            <span key={word + i}>
              <span
                className="animate-word"
                style={{ animationDelay: `${0.1 + i * WORD_STAGGER_S}s` }}
              >
                {word}
              </span>{" "}
            </span>
          ))}
          <span
            className="animate-tint"
            style={{
              animationDelay: `${0.1 + LEAD.length * WORD_STAGGER_S}s, ${TINT_AT_S}s`,
            }}
          >
            {HIGHLIGHT}
          </span>
        </h2>
        <Form
          action="/check"
          className="mt-3 w-full max-w-xl animate-rise text-left"
          style={{ animationDelay: "0.75s" }}
        >
          <AuditUrlField inputId="site-final" />
        </Form>
        <p
          className="animate-rise text-line-strong"
          style={{ animationDelay: "0.9s" }}
        >
          Rather talk it through?{" "}
          <Link
            href={site.bookingUrl}
            className="font-semibold whitespace-nowrap text-white underline underline-offset-4"
          >
            Book a free 15-minute call
          </Link>
        </p>
      </InView>
    </section>
  );
}
