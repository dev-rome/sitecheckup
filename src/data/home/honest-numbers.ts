import { TOTAL_CHECKS } from "@/data/home/check-categories";
import { sampleReport } from "@/data/sample-report";
import { formatMoney, formatRate } from "@/lib/format";

export type EstimateInputId = "visitors" | "rate" | "job";

export interface EstimateInput {
  id: EstimateInputId;
  /** Shown before the label: blank for the first line, "×" after. */
  op: string;
  label: string;
  /** Where the default comes from. */
  source: string;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
}

const sample = sampleReport.revenue;

/** Copy for "Honest numbers": Joe's sample estimate as an editable receipt. */
export const honestNumbers = {
  eyebrow: "Honest numbers",
  title: "Every number shows its working.",
  intro:
    "This is how we worked out what Joe’s site might be costing him. Not your numbers? Drag them and watch the total follow.",
  note: "The share lost is the one number you can’t change. It comes from the checks.",
  lostShare: sample.lostShare,
  lostSource: `the ${TOTAL_CHECKS} checks · fixed`,
};

/** The three defaults a visitor can change. The rate is in percent (3 = 3%). */
export const estimateInputs: EstimateInput[] = [
  {
    id: "visitors",
    op: "",
    label: "Visitors a month",
    source: "your analytics, or a typical figure",
    min: 50,
    max: 3000,
    step: 50,
    format: (v) => v.toLocaleString("en-US"),
  },
  {
    id: "rate",
    op: "×",
    label: "Get in touch",
    source: "average for home services",
    min: 0.5,
    max: 10,
    step: 0.5,
    format: (v) => formatRate(v / 100),
  },
  {
    id: "job",
    op: "×",
    label: "Average job",
    source: "default for plumbers",
    min: 50,
    max: 3000,
    step: 50,
    format: formatMoney,
  },
];

export const estimateDefaults: Record<EstimateInputId, number> = {
  visitors: sample.visitorsPerMonth,
  rate: Math.round(sample.conversionRate * 1000) / 10,
  job: sample.averageJobValue,
};
