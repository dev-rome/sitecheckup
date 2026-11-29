/** Copy for the home page's "How it works" section. */
export const howItWorks = {
  eyebrow: "How it works",
  title: "From your website to a clear plan in about 20 seconds.",
  aside: "No sign-up, nothing to install. You paste, we check, you read.",
  steps: [
    {
      title: "Paste your website",
      body: "Add your site and pick your type of business. That’s it.",
    },
    {
      title: "We check it",
      body: "We visit your home page like a customer would, and Google measures how fast it loads.",
    },
    {
      title: "Get your report",
      body: "A grade, what it may be costing you each month, and the three fixes that matter most.",
    },
  ],
} as const;

/** What the "We check it" illustration ticks off. */
export const checkSteps = [
  "Speed on phones",
  "Booking and tap-to-call",
  "Accessibility",
  "Google and trust",
] as const;
