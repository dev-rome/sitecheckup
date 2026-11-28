export type Grade = "A" | "B" | "C" | "D" | "F";

/** Letter grade for a 0–100 score (brief: A = 90+, B = 80–89, C = 70–79, D = 60–69, F = under 60). */
export function gradeFor(score: number): Grade {
  if (!Number.isFinite(score)) throw new RangeError("score must be a number");
  const s = Math.min(100, Math.max(0, score));
  if (s >= 90) return "A";
  if (s >= 80) return "B";
  if (s >= 70) return "C";
  if (s >= 60) return "D";
  return "F";
}
