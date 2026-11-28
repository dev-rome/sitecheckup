import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { sampleReport } from "@/data/sample-report";

export const metadata: Metadata = {
  title: "Checking your site",
  robots: { index: false },
};

type StepState = "done" | "running" | "waiting";

/**
 * Milestone 2: a static snapshot of the progress screen with fake state.
 * Milestone 6 makes it live (client component, real steps from the API).
 */
const steps: { label: string; state: StepState }[] = [
  { label: "Reaching your site", state: "done" },
  { label: "Checking booking, phone and Google basics", state: "done" },
  { label: "Measuring speed with Google", state: "running" },
  { label: "Checking accessibility", state: "waiting" },
  { label: "Adding up what it may cost you", state: "waiting" },
];

const PROGRESS = 55;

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
          <h1 className="font-display text-[1.75rem] leading-tight font-bold break-words">
            {sampleReport.site}
          </h1>
          <p className="text-[15px] text-muted">
            This usually takes about 20 seconds.
          </p>
        </div>

        <div
          role="progressbar"
          aria-label="Audit progress"
          aria-valuenow={PROGRESS}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 overflow-hidden rounded-full bg-line"
        >
          <div
            className="h-full animate-grow rounded-full bg-trust"
            style={{ width: `${PROGRESS}%` }}
          />
        </div>

        <ol className="flex flex-col rounded-[14px] border border-line bg-white px-4 py-2">
          {steps.map((step, i) => (
            <li
              key={step.label}
              className={`flex min-h-[52px] animate-rise items-center gap-3 border-line-soft not-last:border-b ${
                step.state === "waiting" ? "text-muted" : ""
              }`}
              style={{ animationDelay: `${80 * (i + 1)}ms` }}
            >
              <StepIcon state={step.state} />
              <span
                className={
                  step.state === "running" ? "font-semibold" : undefined
                }
              >
                {step.label}
              </span>
            </li>
          ))}
        </ol>

        <aside className="flex animate-rise flex-col gap-1.5 rounded-[14px] border border-trust-line bg-trust-light p-4 [animation-delay:480ms]">
          <p className="text-[13px] font-semibold text-trust-dark">
            Did you know?
          </p>
          <p className="text-[15px] leading-normal">
            Most people looking for a plumber are on their phone. If calling
            takes more than one tap, many move on to the next result.
          </p>
        </aside>

        <Link
          href="/report"
          className="mt-auto flex min-h-11 items-center justify-center text-[15px] text-trust underline hover:text-trust-dark"
        >
          Skip ahead to the sample report
        </Link>
      </main>
    </>
  );
}

function StepIcon({ state }: { state: StepState }) {
  if (state === "done") {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        role="img"
        aria-label="Done:"
        className="flex-none animate-pop [animation-delay:480ms]"
      >
        <circle cx="12" cy="12" r="11" fill="#15803D" />
        <path
          d="M7 12.5l3.2 3.2L17 9"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (state === "running") {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        role="img"
        aria-label="In progress:"
        className="flex-none animate-spin-slow"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          fill="none"
          stroke="#E4E7EC"
          strokeWidth="3"
        />
        <path
          d="M12 2a10 10 0 0 1 10 10"
          fill="none"
          stroke="#1D4ED8"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      role="img"
      aria-label="Waiting:"
      className="flex-none"
    >
      <circle
        cx="12"
        cy="12"
        r="10"
        fill="none"
        stroke="#667085"
        strokeWidth="2"
      />
    </svg>
  );
}
