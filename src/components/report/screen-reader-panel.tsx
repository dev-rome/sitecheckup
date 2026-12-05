import { SpokenList } from "@/components/report/spoken-list";
import { CheckCircleIcon, WarningIcon } from "@/components/ui/icons";
import type { Report } from "@/lib/report";
import { screenReaderSummary } from "@/lib/screen-reader-summary";

/**
 * "Screen-reader view": what a screen reader announces on the home page,
 * worked out from its HTML, with the problems flagged.
 */
export function ScreenReaderPanel({
  screenReader,
}: Pick<Report, "screenReader">) {
  if (!screenReader) {
    return (
      <div className="rounded-2xl border border-dashed border-line-strong bg-white p-6">
        <p className="font-semibold">We can’t show this page</p>
        <p className="mt-1 leading-normal text-muted">
          It builds itself with scripts, which we don’t run, so we can’t tell
          what a screen reader would announce.
        </p>
      </div>
    );
  }

  const { problems, line } = screenReaderSummary(screenReader);
  const Icon = problems > 0 ? WarningIcon : CheckCircleIcon;
  return (
    <div className="flex flex-col gap-5">
      <p className="max-w-prose leading-relaxed text-muted">
        What a screen reader announces as a visitor moves through the home page
        by its headings, links, buttons, images and form fields. Worked out from
        the page’s code, so real screen readers may word things a little
        differently.
      </p>
      <p className="flex items-start gap-2.5 font-semibold">
        <Icon
          size={20}
          className={`mt-0.5 flex-none ${problems > 0 ? "text-warn" : "text-good"}`}
        />
        {line}
      </p>
      <SpokenList {...screenReader} problems={problems} />
    </div>
  );
}
