import { CATEGORY_WEIGHTS } from "@/lib/constants/scoring";
import type { Category, CategoryId } from "@/lib/report";

type CategoryScore = Pick<Category, "id" | "score">;

/**
 * The overall 0–100 score: each category's score times its weight (brief:
 * scoring), rounded to a whole number. Every category must appear exactly once,
 * so a missing or doubled category can't quietly skew the grade.
 */
export function overallScore(categories: CategoryScore[]): number {
  const ids = Object.keys(CATEGORY_WEIGHTS) as CategoryId[];
  const seen = categories.map((c) => c.id);
  if (seen.length !== ids.length || ids.some((id) => !seen.includes(id))) {
    throw new RangeError(`need one score for each of: ${ids.join(", ")}`);
  }
  const total = categories.reduce(
    (sum, c) => sum + c.score * CATEGORY_WEIGHTS[c.id],
    0,
  );
  return Math.round(total);
}

/** The grade needs at least this many scored categories to be fair. */
export const MIN_SCORED_CATEGORIES = 3;

export interface GradeScore {
  /** 0–100, or null when too few categories could be scored. */
  score: number | null;
  /** Categories left out because they couldn't be scored. */
  missing: CategoryId[];
}

/**
 * The overall score from a real audit, where a category may be unscored
 * (null). The remaining categories' weights are rescaled to add up to 100%,
 * and the missing ones are named so the report can say so. With fewer than
 * three scored categories there's no score: too little to grade fairly.
 */
export function gradeFromCategories(
  categories: { id: CategoryId; score: number | null }[],
): GradeScore {
  const ids = Object.keys(CATEGORY_WEIGHTS) as CategoryId[];
  const byId = new Map(categories.map((c) => [c.id, c.score]));
  if (categories.length !== ids.length || ids.some((id) => !byId.has(id))) {
    throw new RangeError(`need one entry for each of: ${ids.join(", ")}`);
  }
  const scored = ids.filter((id) => byId.get(id) != null);
  const missing = ids.filter((id) => byId.get(id) == null);
  if (scored.length < MIN_SCORED_CATEGORIES) return { score: null, missing };

  const weight = scored.reduce((sum, id) => sum + CATEGORY_WEIGHTS[id], 0);
  const total = scored.reduce(
    (sum, id) => sum + (byId.get(id) as number) * CATEGORY_WEIGHTS[id],
    0,
  );
  return { score: Math.round(total / weight), missing };
}
