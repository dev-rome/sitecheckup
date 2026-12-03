import { businessTypes } from "@/lib/constants/business-types";
import type { RevenueEstimate } from "@/lib/report";
import { estimatedMonthlyLoss, revenueRange } from "@/lib/revenue";

/** The most of a site's possible work we'll ever say it loses. */
export const MAX_LOST_SHARE = 0.5;

/**
 * The share of possible work a site's problems may cost (brief: revenue
 * model): 100 minus the score, to the nearest 5%, never above 50%. A score
 * of 64 gives 35%. It's an estimate, shown with its working on the report.
 */
export function lostShareFor(score: number): number {
  if (!(Number.isFinite(score) && score >= 0 && score <= 100)) {
    throw new RangeError("score must be between 0 and 100");
  }
  const fives = Math.round((100 - score) / 5);
  return Math.min((fives * 5) / 100, MAX_LOST_SHARE);
}

export interface EstimateInputs {
  /** The overall score, or null when there was too little to grade. */
  score: number | null;
  /** A business type id from the home page form; unknown ids use "other". */
  businessType?: string;
  /** The visitor's own numbers from "fine-tune", when they gave them. */
  visitorsPerMonth?: number;
  conversionRate?: number;
  averageJobValue?: number;
}

const OTHER = businessTypes.find((t) => t.id === "other")!;

function checked(value: number | undefined, fallback: number, name: string) {
  if (value === undefined) return fallback;
  if (!(Number.isFinite(value) && value > 0)) {
    throw new RangeError(`${name} must be a number above 0`);
  }
  return value;
}

/**
 * What the site's problems could be costing each month, as a range: the
 * business type's typical numbers (or the visitor's own), times the lost
 * share, 40% either side. No grade means no estimate: we don't invent one.
 */
export function revenueEstimate(
  inputs: EstimateInputs,
): RevenueEstimate | null {
  if (inputs.score === null) return null;
  const type = businessTypes.find((t) => t.id === inputs.businessType) ?? OTHER;
  const conversionRate = checked(
    inputs.conversionRate,
    type.conversion,
    "conversionRate",
  );
  if (conversionRate > 1) {
    throw new RangeError("conversionRate must be a share, at most 1");
  }
  const numbers = {
    visitorsPerMonth: checked(
      inputs.visitorsPerMonth,
      type.visitors,
      "visitorsPerMonth",
    ),
    conversionRate,
    averageJobValue: checked(
      inputs.averageJobValue,
      type.value,
      "averageJobValue",
    ),
    lostShare: lostShareFor(inputs.score),
  };
  return { ...revenueRange(estimatedMonthlyLoss(numbers)), ...numbers };
}
