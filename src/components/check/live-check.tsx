"use client";

import { useEffect, useState } from "react";
import { CheckError } from "@/components/check/check-error";
import { CheckingView } from "@/components/check/checking-view";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ReportView } from "@/components/report/report-view";
import { ButtonLink } from "@/components/ui/button-link";
import type { AuditEvent } from "@/lib/audit/audit-event";
import type { AuditStep } from "@/lib/audit/build-report";
import { runAudit } from "@/lib/audit/read-audit-stream";
import { toReport } from "@/lib/audit/to-report";
import type { Report } from "@/lib/report";

type CheckState =
  | { status: "running"; finished: AuditStep[] }
  | { status: "report"; report: Report }
  | { status: "error"; message: string };

const STARTING: CheckState = { status: "running", finished: [] };

function next(state: CheckState, event: AuditEvent): CheckState {
  switch (event.type) {
    case "progress":
      return state.status === "running"
        ? { status: "running", finished: [...state.finished, event.step] }
        : state;
    case "report":
      return { status: "report", report: toReport(event.report) };
    case "error":
      return { status: "error", message: event.message };
  }
}

interface LiveCheckProps {
  site: string;
  type?: string;
}

/**
 * Runs one audit and shows its progress, then the report or why it stopped.
 * Leaving the page cancels the request, which stops the audit on the server.
 */
export function LiveCheck({ site, type }: LiveCheckProps) {
  const [state, setState] = useState<CheckState>(STARTING);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void runAudit(
      { site, type },
      {
        signal: controller.signal,
        onEvent: (event) => setState((current) => next(current, event)),
      },
    );
    return () => controller.abort();
  }, [site, type, attempt]);

  // Move focus to the result so screen readers start there, at the top.
  useEffect(() => {
    if (state.status !== "running") document.getElementById("main")?.focus();
  }, [state.status]);

  if (state.status === "running") {
    return <CheckingView site={site} finished={state.finished} />;
  }

  if (state.status === "error") {
    return (
      <CheckError
        message={state.message}
        onRetry={() => {
          setState(STARTING);
          setAttempt((n) => n + 1);
        }}
      />
    );
  }

  return (
    <>
      <SiteHeader>
        <ButtonLink href="/" variant="dark">
          Check another site
        </ButtonLink>
      </SiteHeader>
      <main id="main" tabIndex={-1} className="outline-none">
        <ReportView report={state.report} />
      </main>
      <SiteFooter />
    </>
  );
}
