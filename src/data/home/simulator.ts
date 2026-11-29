import { visionFilterId } from "@/lib/constants/vision-filters";

export interface VisionView {
  id: string;
  label: string;
  /** What this visitor notices on the sample site, in one line. */
  note: string;
  /** CSS `filter` value that simulates the view. */
  filter: string;
}

/** Copy for "See it through their eyes". The first view is the original site. */
export const simulator = {
  eyebrow: "See it through their eyes",
  title: "Not everyone sees your site the way you do.",
  intro:
    "Pick a view to see Joe’s site the way some of his customers do. Your report shows your own site this way.",
  views: [
    {
      id: "normal",
      label: "As designed",
      note: "What you see.",
      filter: "none",
    },
    {
      id: "deuteranopia",
      label: "Red-green colour blindness",
      note: "The emergency and regular buttons look the same.",
      filter: `url(#${visionFilterId("deuteranopia")})`,
    },
    {
      id: "tritanopia",
      label: "Blue-yellow colour blindness",
      note: "Greens and blues blend together.",
      filter: `url(#${visionFilterId("tritanopia")})`,
    },
    {
      id: "achromatopsia",
      label: "No colour",
      note: "Anything shown only by colour disappears.",
      filter: "grayscale(1)",
    },
    {
      id: "blur",
      label: "Blurred vision",
      note: "Pale grey text goes first.",
      filter: "blur(0.15rem)",
    },
  ] satisfies VisionView[],
};
