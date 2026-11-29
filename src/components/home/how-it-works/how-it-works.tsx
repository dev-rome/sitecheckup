import { StepCheck } from "@/components/home/how-it-works/step-check";
import { StepPaste } from "@/components/home/how-it-works/step-paste";
import { StepReport } from "@/components/home/how-it-works/step-report";
import {
  TimelineStep,
  type StepTiming,
} from "@/components/home/how-it-works/timeline-step";
import { InView } from "@/components/ui/in-view";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { howItWorks } from "@/data/home/how-it-works";
import { delayStyle } from "@/lib/motion";

/**
 * The story plays left to right once the section is in view: each node pops as
 * the rail reaches it, then that step's illustration runs. Seconds from start.
 */
const TIMING: StepTiming[] = [
  { node: 0.2, illustration: 0.3, text: 0.45, connector: 0.55 },
  { node: 1.15, illustration: 1.2, text: 1.35, connector: 1.8 },
  { node: 2.4, illustration: 2.45, text: 2.6 },
];

const ILLUSTRATIONS = [StepPaste, StepCheck, StepReport];

export function HowItWorks() {
  const { eyebrow, title, aside, steps } = howItWorks;

  return (
    <Section id="how" labelledBy="how-title">
      <InView className="flex flex-col gap-12 lg:gap-16">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <SectionHeading id="how-title" eyebrow={eyebrow} title={title} />
          <p
            className="max-w-xs animate-rise text-lg leading-relaxed text-muted"
            style={delayStyle(0.16)}
          >
            {aside}
          </p>
        </div>
        <ol className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {steps.map((step, i) => {
            const Illustration = ILLUSTRATIONS[i];
            return (
              <TimelineStep
                key={step.title}
                number={i + 1}
                title={step.title}
                body={step.body}
                timing={TIMING[i]}
              >
                <Illustration start={TIMING[i].illustration} />
              </TimelineStep>
            );
          })}
        </ol>
      </InView>
    </Section>
  );
}
