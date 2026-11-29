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

/** How far the shown range reaches either side of the worked-out loss. */
export const RANGE_SPREAD = 0.4;

const toNearestTen = (dollars: number) => Math.round(dollars / 10) * 10;

/**
 * The monthly range shown for an estimate: 40% either side of the worked-out
 * loss, rounded to the nearest $10. A range, because every business is different.
 */
export function revenueRange(monthlyLoss: number): {
  low: number;
  high: number;
} {
  if (!(Number.isFinite(monthlyLoss) && monthlyLoss >= 0)) {
    throw new RangeError("monthlyLoss must be a number of dollars, 0 or more");
  }
  return {
    low: toNearestTen(monthlyLoss * (1 - RANGE_SPREAD)),
    high: toNearestTen(monthlyLoss * (1 + RANGE_SPREAD)),
  };
}

/** A lost share as "1 in N" for plain-English copy: 0.35 → 3. */
export function lostCustomersOneIn(lostShare: number): number {
  if (!(lostShare > 0 && lostShare <= 1)) {
    throw new RangeError("lostShare must be between 0 (exclusive) and 1");
  }
  return Math.round(1 / lostShare);
}
