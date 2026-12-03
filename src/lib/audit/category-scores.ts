import { allChecks } from "@/lib/audit/checks";
import type { NotChecked } from "@/lib/audit/checks/run-checks";
import type { PageSpeedCategory } from "@/lib/audit/pagespeed/read-result";
import { CATEGORY_WEIGHTS } from "@/lib/constants/scoring";
import type { CategoryId, Finding, FindingStatus, Source } from "@/lib/report";

/** What each result is worth in a category's average. */
export const POINTS: Record<FindingStatus, number> = {
  passed: 100,
  warning: 50,
  serious: 0,
};

/** Google's score that makes up (part of) each category, if any. */
const GOOGLE_SCORE: Partial<Record<CategoryId, PageSpeedCategory>> = {
  speed: "performance",
  accessibility: "accessibility",
  findability: "seo",
};

/** Our checks only; Google's findings are already inside Google's scores. */
const OUR_CHECK_IDS = new Set(allChecks.map((c) => c.id));

export interface CategoryScore {
  id: CategoryId;
  /** 0–100, or null when there wasn't enough to score it fairly. */
  score: number | null;
  source: Source;
  /** Why the score is partial or missing, for the report. */
  note?: string;
}

export interface ScoreInputs {
  findings: Finding[];
  notChecked: NotChecked[];
  /** Google's 0–100 scores, or null when Google's test gave no result. */
  google: Record<PageSpeedCategory, number | null> | null;
}

const average = (values: number[]) =>
  values.reduce((sum, v) => sum + v, 0) / values.length;

/**
 * The average of our checks in a category, or null with a reason when fewer
 * than half of them could run: a score on one check out of four isn't fair.
 */
function ourScore(category: CategoryId, inputs: ScoreInputs) {
  const ours = inputs.findings.filter(
    (f) => f.category === category && OUR_CHECK_IDS.has(f.id),
  );
  const skipped = inputs.notChecked.filter(
    (n) => n.category === category && OUR_CHECK_IDS.has(n.id),
  ).length;
  const total = ours.length + skipped;
  if (total === 0 || ours.length * 2 < total) {
    return {
      score: null,
      reason: `only ${ours.length} of our ${total} checks could run`,
    };
  }
  return { score: average(ours.map((f) => POINTS[f.status])), reason: "" };
}

function googleScore(category: CategoryId, inputs: ScoreInputs) {
  const key = GOOGLE_SCORE[category];
  return key && inputs.google ? inputs.google[key] : null;
}

function scoreCategory(id: CategoryId, inputs: ScoreInputs): CategoryScore {
  const google = googleScore(id, inputs);
  if (id === "speed") {
    return google === null
      ? {
          id,
          score: null,
          source: "lighthouse",
          note: "Google’s speed test gave no result.",
        }
      : { id, score: google, source: "lighthouse" };
  }

  const ours = ourScore(id, inputs);
  if (!GOOGLE_SCORE[id]) {
    return ours.score === null
      ? {
          id,
          score: null,
          source: "our-check",
          note: `Not scored: ${ours.reason}.`,
        }
      : { id, score: Math.round(ours.score), source: "our-check" };
  }

  if (google !== null && ours.score !== null) {
    return { id, score: Math.round((google + ours.score) / 2), source: "both" };
  }
  if (google !== null) {
    return {
      id,
      score: google,
      source: "lighthouse",
      note: `Google’s score only: ${ours.reason}.`,
    };
  }
  if (ours.score !== null) {
    return {
      id,
      score: Math.round(ours.score),
      source: "our-check",
      note: "Our checks only: Google’s test gave no result.",
    };
  }
  return {
    id,
    score: null,
    source: "both",
    note: `Not scored: Google’s test gave no result and ${ours.reason}.`,
  };
}

/**
 * The five category scores (brief: scoring). Each of our checks counts
 * passed 100, worth fixing 50, serious 0; "not checked" is left out. Speed is
 * Google's performance score; Accessibility and Findability are half
 * Google's score and half ours; Easy to book and Trust are ours alone.
 */
export function categoryScores(inputs: ScoreInputs): CategoryScore[] {
  return (Object.keys(CATEGORY_WEIGHTS) as CategoryId[]).map((id) =>
    scoreCategory(id, inputs),
  );
}
