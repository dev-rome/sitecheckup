import type { CategoryId } from "@/lib/report";

/**
 * How much each category counts towards the overall grade (brief: scoring).
 * The single source of truth for the home page copy and `gradeFromCategories` (lib/scoring).
 */
export const CATEGORY_WEIGHTS: Record<CategoryId, number> = {
  speed: 0.25,
  booking: 0.25,
  accessibility: 0.2,
  findability: 0.15,
  trust: 0.15,
};
