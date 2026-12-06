import { ReportHeading } from "@/components/report/report-heading";
import { InView } from "@/components/ui/in-view";
import { delayStyle } from "@/lib/motion";
import type { Fix } from "@/lib/report";

const FIRST_FIX_S = 0.15;
const FIX_STAGGER_S = 0.1;

/** The three fixes that matter most, as numbered rows in one white card. */
export function TopFixes({ fixes }: { fixes: Fix[] }) {
  if (fixes.length === 0) return null;
  const heading =
    fixes.length === 1
      ? "Fix this first"
      : `Fix these ${fixes.length} things first`;

  return (
    <section
      aria-labelledby="fixes"
      className="rounded-3xl border border-line bg-white p-6 sm:p-8"
    >
      <InView className="flex flex-col gap-2">
        <ReportHeading id="fixes">{heading}</ReportHeading>
        <ol>
          {fixes.map((fix, i) => (
            <li
              key={fix.title}
              className="flex animate-rise break-inside-avoid gap-4 border-line-soft py-4 not-last:border-b last:pb-0 sm:gap-5"
              style={delayStyle(FIRST_FIX_S + i * FIX_STAGGER_S)}
            >
              <span
                aria-hidden="true"
                className="flex size-8 flex-none items-center justify-center rounded-full bg-ink font-display text-base font-bold text-white sm:size-9 sm:text-lg"
              >
                {i + 1}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-base font-semibold sm:text-lg">
                  {fix.title}
                </h3>
                <p className="leading-relaxed text-muted">{fix.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </InView>
    </section>
  );
}
