import { SiteHeader } from "@/components/layout/site-header";
import { ProgressBar } from "@/components/progress/progress-bar";
import { ProgressSteps } from "@/components/progress/progress-steps";
import { WaitingTip } from "@/components/progress/waiting-tip";
import type { AuditStep } from "@/lib/audit/build-report";
import { liveProgress } from "@/lib/progress";

const TIP =
  "Most people looking for a local business are on their phone. If calling takes more than one tap, many move on to the next result.";

interface CheckingViewProps {
  /** The address being checked; null until the page has read it. */
  site: string | null;
  finished?: AuditStep[];
}

/** The progress screen while an audit runs. */
export function CheckingView({ site, finished = [] }: CheckingViewProps) {
  const { steps, percent } = liveProgress(finished);
  const done = steps.filter((s) => s.state === "done").map((s) => s.label);

  return (
    <>
      <SiteHeader />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-5 py-8 outline-none sm:py-12"
      >
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted">Checking</p>
          <h1 className="font-display text-3xl leading-tight font-bold wrap-break-word">
            {site ?? "your site"}
          </h1>
          <p className="text-base text-muted">
            This usually takes under a minute.
          </p>
        </div>

        <ProgressBar percent={percent} label="Check progress" />
        <ProgressSteps steps={steps} />
        <p aria-live="polite" className="sr-only">
          {done.length > 0 && `Finished: ${done.join(". ")}.`}
        </p>
        <WaitingTip>{TIP}</WaitingTip>
      </main>
    </>
  );
}
