import { sampleFindings } from "@/data/sample-findings";
import type { Report } from "@/lib/report";

/**
 * Fake results for the fictional demo business (milestone 2: static UI).
 * Numbers match the approved design concept; milestone 3 replaces this with
 * saved results produced by the audit engine.
 */
export const sampleReport: Report = {
  sample: true,
  site: "joesplumbing.example",
  businessType: "Home services",
  checkedOn: "2026-11-28",
  score: 64,
  summary:
    "Customers can find you, but the site is slow on phones and gives them no easy way to book.",
  revenue: {
    low: 1140,
    high: 2650,
    visitorsPerMonth: 400,
    conversionRate: 0.03,
    averageJobValue: 450,
    lostShare: 0.35,
  },
  categories: [
    { id: "speed", name: "Speed", score: 41, source: "lighthouse" },
    { id: "booking", name: "Easy to book", score: 45, source: "our-check" },
    { id: "accessibility", name: "Accessibility", score: 72, source: "both" },
    { id: "findability", name: "Findability", score: 83, source: "both" },
    { id: "trust", name: "Trust", score: 70, source: "our-check" },
  ],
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
