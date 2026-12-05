import { auditSite } from "@/lib/audit/audit-site";
import {
  categoryScores,
  type CategoryScore,
} from "@/lib/audit/category-scores";
import { runGoogleChecks } from "@/lib/audit/checks/run-google-checks";
import {
  runPageSpeed,
  type PageSpeedOutcome,
  type RunOptions,
} from "@/lib/audit/pagespeed/pagespeed-client";
import { strengths, summaryLine, topFixes } from "@/lib/audit/report-text";
import type { SafeFetchOptions } from "@/lib/audit/safe-fetch/safe-fetch";
import { businessTypes } from "@/lib/constants/business-types";
import { CATEGORY_WEIGHTS } from "@/lib/constants/scoring";
import { gradeFor, type Grade } from "@/lib/grade";
import type {
  CategoryId,
  Finding,
  Fix,
  NotChecked,
  RevenueEstimate,
  ScreenReaderView,
} from "@/lib/report";
import { revenueEstimate, type EstimateInputs } from "@/lib/revenue-estimate";
import { gradeFromCategories } from "@/lib/scoring";

/** A real audit's result. Unlike the sample, any part may be missing. */
export interface SiteReport {
  /** The page that was checked, after redirects. */
  site: string;
  checkedAt: Date;
  businessType: string;
  grade: {
    /** 0–100 and A–F, or null when too few categories could be scored. */
    score: number | null;
    letter: Grade | null;
    /** Categories left out of the grade. */
    missing: CategoryId[];
  };
  categories: CategoryScore[];
  revenue: RevenueEstimate | null;
  /** Ours and Google's, in report order. */
  findings: Finding[];
  notChecked: NotChecked[];
  topFixes: Fix[];
  summary: string;
  strengths: string;
  /** What a screen reader announces on the page, or null for a script-built page. */
  screenReader: ScreenReaderView | null;
  google:
    | { ran: true; lighthouseVersion: string; screenshot: string | null }
    | { ran: false; reason: string };
}

type Estimate = Omit<EstimateInputs, "score">;

/** The two parts of an audit, reported as each one finishes. */
export type AuditStep = "our-checks" | "google";

export interface BuildOptions extends Estimate {
  checkedAt?: Date;
  /** Called as each part finishes, so a page can show real progress. */
  onProgress?: (step: AuditStep) => void;
  /** Stops Google's test early, e.g. when the visitor leaves the page. */
  signal?: AbortSignal;
  /** Test seams for our own fetch and for Google's test. */
  fetch?: SafeFetchOptions;
  google?: (input: string, options: RunOptions) => Promise<PageSpeedOutcome>;
}

const CATEGORY_ORDER = Object.keys(CATEGORY_WEIGHTS) as CategoryId[];

const inReportOrder = (findings: Finding[]) =>
  [...findings].sort(
    (a, b) =>
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category),
  );

const OTHER = businessTypes.find((t) => t.id === "other")!;

const labelFor = (id?: string) =>
  (businessTypes.find((t) => t.id === id) ?? OTHER).label;

/**
 * Checks a site end to end: our checks and Google's test run at the same
 * time, then the scores, grade, estimate and report text are worked out from
 * what they found. If our own fetch fails there's no report (it throws
 * `AuditUrlError` or `AuditFetchError`) and Google's test is stopped. If only
 * Google's test fails, the report goes ahead with Google's checks listed as
 * not checked.
 */
export async function buildReport(
  input: string,
  options: BuildOptions = {},
): Promise<SiteReport> {
  const stopGoogle = new AbortController();
  const signal = options.signal
    ? AbortSignal.any([stopGoogle.signal, options.signal])
    : stopGoogle.signal;
  const googleRun = (options.google ?? runPageSpeed)(input, { signal }).then(
    (outcome) => {
      options.onProgress?.("google");
      return outcome;
    },
  );
  let ours;
  try {
    ours = await auditSite(input, {
      checkedAt: options.checkedAt,
      fetch: options.fetch,
    });
    options.onProgress?.("our-checks");
  } catch (error) {
    stopGoogle.abort();
    await googleRun;
    throw error;
  }
  const google = await googleRun;
  const fromGoogle = runGoogleChecks(google);

  const findings = inReportOrder([...ours.findings, ...fromGoogle.findings]);
  const notChecked = [...ours.notChecked, ...fromGoogle.notChecked];
  const categories = categoryScores({
    findings,
    notChecked,
    google: google.ok ? google.result.scores : null,
  });
  const grade = gradeFromCategories(categories);

  return {
    site: ours.url,
    checkedAt: ours.checkedAt,
    businessType: labelFor(options.businessType),
    grade: {
      ...grade,
      letter: grade.score === null ? null : gradeFor(grade.score),
    },
    categories,
    revenue: revenueEstimate({
      score: grade.score,
      businessType: options.businessType,
      visitorsPerMonth: options.visitorsPerMonth,
      conversionRate: options.conversionRate,
      averageJobValue: options.averageJobValue,
    }),
    findings,
    notChecked,
    topFixes: topFixes(findings),
    summary: summaryLine(findings),
    strengths: strengths(findings),
    screenReader: ours.screenReader,
    google: google.ok
      ? {
          ran: true,
          lighthouseVersion: google.result.lighthouseVersion,
          screenshot: google.result.screenshot,
        }
      : { ran: false, reason: google.reason },
  };
}
