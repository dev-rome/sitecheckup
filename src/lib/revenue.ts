import type { RevenueEstimate } from "./report";

type WorkInputs = Pick<
  RevenueEstimate,
  "visitorsPerMonth" | "conversionRate" | "averageJobValue"
>;

/** Dollar value of the work a site could bring in each month before any problems. */
export function possibleMonthlyWork(r: WorkInputs): number {
  return r.visitorsPerMonth * r.conversionRate * r.averageJobValue;
}

type LossInputs = WorkInputs & Pick<RevenueEstimate, "lostShare">;

/** Work lost each month (possible work × lost share), rounded to the nearest $10. */
export function estimatedMonthlyLoss(r: LossInputs): number {
  return Math.round((possibleMonthlyWork(r) * r.lostShare) / 10) * 10;
}

/** A lost share as "1 in N" for plain-English copy: 0.35 → 3. */
export function lostCustomersOneIn(lostShare: number): number {
  if (!(lostShare > 0 && lostShare <= 1)) {
    throw new RangeError("lostShare must be between 0 (exclusive) and 1");
  }
  return Math.round(1 / lostShare);
}
