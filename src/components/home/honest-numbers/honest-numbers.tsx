import { EstimateReceipt } from "@/components/home/honest-numbers/estimate-receipt";
import { InView } from "@/components/ui/in-view";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { honestNumbers } from "@/data/home/honest-numbers";

export function HonestNumbers() {
  const { eyebrow, title, intro, note } = honestNumbers;

  return (
    <Section id="numbers" labelledBy="numbers-title" tone="tint">
      <InView className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-5">
          <SectionHeading id="numbers-title" eyebrow={eyebrow} title={title} />
          <p
            className="animate-rise text-lg leading-relaxed text-muted"
            style={{ animationDelay: "0.16s" }}
          >
            {intro}
          </p>
          <p
            className="animate-rise text-muted"
            style={{ animationDelay: "0.24s" }}
          >
            {note}
          </p>
        </div>
        <EstimateReceipt />
      </InView>
    </Section>
  );
}
