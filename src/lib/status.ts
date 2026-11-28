export type StatusLevel = "good" | "fair" | "poor";

export interface Status {
  level: StatusLevel;
  /** Plain-English word shown next to every score, so status never relies on colour alone. */
  label: string;
}

const LABELS: Record<StatusLevel, string> = {
  good: "Good",
  fair: "Could be better",
  poor: "Needs work",
};

/** Status for a 0–100 category score: 80+ good, 60–79 could be better, under 60 needs work. */
export function statusFor(score: number): Status {
  if (!Number.isFinite(score)) throw new RangeError("score must be a number");
  const s = Math.min(100, Math.max(0, score));
  const level: StatusLevel = s >= 80 ? "good" : s >= 60 ? "fair" : "poor";
  return { level, label: LABELS[level] };
}
