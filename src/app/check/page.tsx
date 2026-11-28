import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { ProgressBar } from "@/components/progress/progress-bar";
import { ProgressSteps } from "@/components/progress/progress-steps";
import { WaitingTip } from "@/components/progress/waiting-tip";
import { sampleProgress } from "@/data/sample-progress";
import { sampleReport } from "@/data/sample-report";

export const metadata: Metadata = {
  title: "Checking your site",
  robots: { index: false },
};

export default function CheckPage() {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        className="mx-auto flex w-full max-w-lg flex-1 flex-col gap-6 px-5 py-8 sm:py-12"
      >
        <div className="flex flex-col gap-2">
          <p className="text-sm text-muted">Checking</p>
          <h1 className="font-display text-3xl leading-tight font-bold wrap-break-word">
            {sampleReport.site}
          </h1>
          <p className="text-base text-muted">
            This usually takes about 20 seconds.
          </p>
        </div>

        <ProgressBar percent={sampleProgress.percent} label="Audit progress" />
        <ProgressSteps steps={sampleProgress.steps} />
        <WaitingTip>{sampleProgress.tip}</WaitingTip>

        <Link
          href="/report"
          className="mt-auto flex min-h-11 items-center justify-center text-base text-trust underline hover:text-trust-dark"
        >
          Skip ahead to the sample report
        </Link>
      </main>
    </>
  );
}
