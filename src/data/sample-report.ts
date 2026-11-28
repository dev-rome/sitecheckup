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
  findings: [
    {
      id: "slow-load",
      category: "speed",
      status: "serious",
      title: "Takes 6.2 seconds to load on phones",
      meaning:
        "Google measured when the main content appears on a typical phone.",
      fix: "Resize and compress the large photos first.",
      details:
        "Largest Contentful Paint: 6.2 s on a simulated mid-range phone. Good is under 2.5 s.",
      source: "lighthouse",
    },
    {
      id: "layout-stable",
      category: "speed",
      status: "passed",
      title: "Page doesn’t jump around while loading",
      source: "lighthouse",
    },
    {
      id: "no-booking",
      category: "booking",
      status: "serious",
      title: "No booking or quote button",
      meaning:
        "We couldn’t find a way to book, schedule or ask for a quote on the home page.",
      fix: "Add a “Get a free quote” button at the top of every page.",
      details:
        "Looked for buttons or links mentioning book, schedule, appointment, quote or estimate, and for any form. Found none.",
      source: "our-check",
    },
    {
      id: "phone-not-tappable",
      category: "booking",
      status: "warning",
      title: "Phone number isn’t tap-to-call",
      meaning: "555-0142 is plain text, so phone users have to copy it.",
      fix: "Turn it into a link that dials on tap.",
      details:
        "Found a phone number in the page text with no tel: link around it.",
      source: "our-check",
    },
    {
      id: "mobile-layout",
      category: "booking",
      status: "passed",
      title: "Works on phone screens",
      source: "our-check",
    },
    {
      id: "image-alt",
      category: "accessibility",
      status: "serious",
      title: "8 images have no description",
      meaning:
        "Screen readers will read out file names like “IMG_2034.jpg” instead.",
      fix: "Add a short description (alt text) to each photo.",
      details: "8 of 11 <img> elements have no alt attribute.",
      source: "both",
    },
    {
      id: "contrast",
      category: "accessibility",
      status: "warning",
      title: "Some text is hard to read",
      meaning: "Light-grey text on white fails the contrast check.",
      fix: "Darken body text to at least #595959.",
      details:
        "Body text #A0A0A0 on #FFFFFF has a contrast ratio of 2.6:1. WCAG AA needs 4.5:1.",
      source: "lighthouse",
    },
    {
      id: "link-names",
      category: "accessibility",
      status: "warning",
      title: "Links that just say “click here”",
      meaning:
        "Screen-reader users hear “link, click here” and can’t tell where it goes.",
      fix: "Say where the link goes, like “See our prices”.",
      details: "2 links have the text “click here”.",
      source: "our-check",
    },
    {
      id: "form-labels",
      category: "accessibility",
      status: "warning",
      title: "A form field has no label",
      meaning: "Screen readers announce it as “edit text, blank”.",
      fix: "Give the field a visible label like “Your email”.",
      details: "1 <input> has no <label>, aria-label or aria-labelledby.",
      source: "both",
    },
    {
      id: "page-language",
      category: "accessibility",
      status: "passed",
      title: "Page language is set",
      source: "our-check",
    },
    {
      id: "zoom",
      category: "accessibility",
      status: "passed",
      title: "Visitors can zoom in",
      source: "our-check",
    },
    {
      id: "structured-data",
      category: "findability",
      status: "warning",
      title: "Google doesn’t have your business details",
      meaning:
        "Your hours, address and phone aren’t marked up for Google, so they may not show in search.",
      fix: "Add LocalBusiness details (structured data) to the home page.",
      details: "No JSON-LD or microdata of type LocalBusiness found.",
      source: "our-check",
    },
    {
      id: "title",
      category: "findability",
      status: "passed",
      title: "Clear page title on Google",
      source: "our-check",
    },
    {
      id: "description",
      category: "findability",
      status: "passed",
      title: "Clear description on Google",
      source: "our-check",
    },
    {
      id: "copyright",
      category: "trust",
      status: "warning",
      title: "Copyright year says 2017",
      meaning:
        "An old year makes the site look abandoned, and visitors may wonder if you’re still open.",
      fix: "Update the year in the footer, or have it update itself.",
      details: "Footer text: “© 2017 Joe’s Plumbing”.",
      source: "our-check",
    },
    {
      id: "https",
      category: "trust",
      status: "passed",
      title: "Loads over a secure connection",
      source: "our-check",
    },
    {
      id: "hours",
      category: "trust",
      status: "passed",
      title: "Opening hours are shown",
      source: "our-check",
    },
    {
      id: "links-work",
      category: "trust",
      status: "passed",
      title: "All links work",
      source: "our-check",
    },
  ],
  strengths:
    "Your site has a clear title and description on Google, and it loads over a secure connection.",
};
