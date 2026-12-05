import { sampleFindings } from "@/data/sample-findings";
import { sampleScreenReader } from "@/data/sample-screen-reader";
import type { Category, Report } from "@/lib/report";
import { revenueEstimate } from "@/lib/revenue-estimate";
import { gradeFromCategories } from "@/lib/scoring";

/**
 * Fake results for the fictional demo business, shown on the sample report.
 * Category scores were nudged from the design concept so the weighted grade
 * really is 64 (D). The grade and estimate come from the same functions as a
 * real audit, so the sample can't drift from how real reports are worked out.
 */
const categories: Category[] = [
  { id: "speed", name: "Speed", score: 45, source: "lighthouse" },
  { id: "booking", name: "Easy to book", score: 52, source: "our-check" },
  { id: "accessibility", name: "Accessibility", score: 76, source: "both" },
  { id: "findability", name: "Findability", score: 88, source: "both" },
  { id: "trust", name: "Trust", score: 76, source: "our-check" },
];

const BUSINESS_TYPE = "home-services";

const { score } = gradeFromCategories(categories);
const revenue = revenueEstimate({ score, businessType: BUSINESS_TYPE });
if (score === null || revenue === null) {
  throw new Error("The sample report scores all five categories.");
}

export const sampleReport = {
  sample: true,
  site: "joesplumbing.example",
  businessType: "Home services",
  checkedOn: "2026-11-28",
  score,
  leftOut: [],
  // Joe's site is a mock-up drawn in the page, not a screenshot.
  screenshot: null,
  screenReader: sampleScreenReader,
  summary:
    "Customers can find you, but the site is slow on phones and gives them no easy way to book.",
  revenue,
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
  notChecked: [],
  strengths:
    "Your site has a clear title and description on Google, and it loads over a secure connection.",
} satisfies Report;
