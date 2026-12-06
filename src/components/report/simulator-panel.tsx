import Image from "next/image";
import { JoesSiteMock } from "@/components/home/simulator/joes-site-mock";
import { ViewSwitcher } from "@/components/simulator/view-switcher";
import { VisionFilterDefs } from "@/components/simulator/vision-filter-defs";
import { generalViews, joeViews } from "@/data/vision-views";
import type { Report } from "@/lib/report";
import { simulatorSource } from "@/lib/simulator";

type SimulatorPanelProps = Pick<
  Report,
  "sample" | "site" | "screenshot" | "googleSkipped"
>;

/**
 * "See it through their eyes": the site's first screen on a phone, from
 * Google's test, through each kind of vision. The sample uses Joe's mock-up.
 */
export function SimulatorPanel(props: SimulatorPanelProps) {
  const source = simulatorSource(props);

  if (source.kind === "none") {
    return (
      <div className="rounded-2xl border border-dashed border-line-strong bg-white p-6">
        <p className="font-semibold">No picture of your page this time</p>
        <p className="mt-1 leading-normal text-muted">
          {source.reason} Run the check again to see your site through their
          eyes.
        </p>
      </div>
    );
  }

  const sample = source.kind === "sample";
  const views = sample ? joeViews : generalViews;
  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-prose leading-relaxed text-muted print:hidden">
        {sample
          ? "Pick a view to see Joe’s site the way some of his customers do."
          : "Your home page’s first screen on a phone, as Google’s test saw it. Pick a view to see it the way some of your visitors do."}
      </p>
      <p className="hidden max-w-prose leading-relaxed text-muted print:block">
        {sample ? "Joe’s site" : "Your home page on a phone"}, in the view
        picked on screen. Online, the report switches between {views.length}{" "}
        views of how some visitors see it.
      </p>
      <VisionFilterDefs />
      <ViewSwitcher
        views={views}
        address={props.site}
        autoplay={false}
        phone={!sample}
        label={sample ? undefined : "Your home page on a phone"}
        site={
          sample ? (
            <JoesSiteMock />
          ) : (
            // Width and height only hint at the shape; CSS keeps the real one.
            <Image
              src={source.src}
              alt=""
              width={412}
              height={823}
              className="block h-auto w-full"
            />
          )
        }
      />
    </div>
  );
}
