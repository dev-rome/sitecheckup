import { sampleFindings } from "@/data/sample-findings";
import type { Category, Report } from "@/lib/report";
import { estimatedMonthlyLoss, revenueRange } from "@/lib/revenue";
import { overallScore } from "@/lib/scoring";

/**
 * Fake results for the fictional demo business. Category scores were nudged
 * from the design concept so the weighted overall score really is 64 (D);
 * the audit engine replaces this with real results in later milestones.
 */
const categories: Category[] = [
  { id: "speed", name: "Speed", score: 45, source: "lighthouse" },
  { id: "booking", name: "Easy to book", score: 52, source: "our-check" },
  { id: "accessibility", name: "Accessibility", score: 76, source: "both" },
  { id: "findability", name: "Findability", score: 88, source: "both" },
  { id: "trust", name: "Trust", score: 76, source: "our-check" },
];

/** Defaults for home services; the shown range is worked out from them. */
const revenueInputs = {
  visitorsPerMonth: 400,
  conversionRate: 0.03,
  averageJobValue: 450,
  lostShare: 0.35,
};

export const sampleReport: Report = {
  sample: true,
  site: "joesplumbing.example",
  businessType: "Home services",
  checkedOn: "2026-11-28",
  score: overallScore(categories),
  summary:
    "Customers can find you, but the site is slow on phones and gives them no easy way to book.",
  revenue: {
    ...revenueInputs,
    ...revenueRange(estimatedMonthlyLoss(revenueInputs)),
  },
  categories,
  topFixes: [
    {
      title: "Add a “Book now” or “Get a quote” button",
      body: "There’s no clear way to book. Put a button at the top of every page that opens a short form or booking calendar.",
    },
    {
      title: "Make the site load faster on phones",
      body: "The main content takes 6.2 seconds to appear. Shrinking the large photos is usually the biggest win.",
    },
    {
      title: "Make your phone number tap-to-call",
      body: "Your number is shown as plain text, so phone users have to copy it. Turn it into a link that dials on tap.",
    },
  ],
  findings: sampleFindings,
  strengths:
    "Your site has a clear title and description on Google, and it loads over a secure connection.",
};
