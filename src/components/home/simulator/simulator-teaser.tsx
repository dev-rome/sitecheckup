import { JoesSiteMock } from "@/components/home/simulator/joes-site-mock";
import { ViewSwitcher } from "@/components/simulator/view-switcher";
import { VisionFilterDefs } from "@/components/simulator/vision-filter-defs";
import { InView } from "@/components/ui/in-view";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { simulator } from "@/data/home/simulator";
import { delayStyle } from "@/lib/motion";

/** A teaser of the accessibility simulator, on Joe's made-up site. Reports show the visitor's own. */
export function SimulatorTeaser() {
  const { eyebrow, title, intro, views } = simulator;

  return (
    <Section id="simulator" labelledBy="simulator-title">
      <InView className="flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <SectionHeading
            id="simulator-title"
            eyebrow={eyebrow}
            title={title}
          />
          <p
            className="max-w-sm animate-rise text-lg leading-relaxed text-muted"
            style={delayStyle(0.16)}
          >
            {intro}
          </p>
        </div>
        <VisionFilterDefs />
        <ViewSwitcher
          views={views}
          site={<JoesSiteMock />}
          address="joesplumbing.example"
        />
      </InView>
    </Section>
  );
}
