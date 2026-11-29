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
