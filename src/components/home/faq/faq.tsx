import Link from "next/link";
import { AnsweredBy } from "@/components/home/faq/answered-by";
import { FaqItem } from "@/components/home/faq/faq-item";
import { InView } from "@/components/ui/in-view";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { faqIntro, faqs } from "@/data/home/faqs";
import { site } from "@/lib/constants/site";

export function Faq() {
  const { eyebrow, title, answeredBy } = faqIntro;

  return (
    <Section id="faq" labelledBy="faq-title">
      <InView className="flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="flex flex-col gap-4">
            <SectionHeading id="faq-title" eyebrow={eyebrow} title={title} />
            <AnsweredBy text={answeredBy} />
          </div>
          <p
            className="animate-rise text-muted"
            style={{ animationDelay: "0.18s" }}
          >
            Something else?{" "}
            <Link
              href={site.bookingUrl}
              className="font-semibold text-trust underline underline-offset-4"
            >
              Book a free call
            </Link>
          </p>
        </div>
        <div className="flex flex-col gap-2.5">
          {faqs.map((faq, i) => (
            <FaqItem key={faq.question} faq={faq} index={i} open={i === 0} />
          ))}
        </div>
      </InView>
    </Section>
  );
}
