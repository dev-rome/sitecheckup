import { visionFilterId } from "@/lib/constants/vision-filters";

export interface VisionView {
  id: string;
  label: string;
  /** What this visitor notices, in one line. */
  note: string;
  /** CSS `filter` value that simulates the view. */
  filter: string;
}

const VIEWS = [
  { id: "normal", label: "As designed", filter: "none" },
  {
    id: "deuteranopia",
    label: "Red-green colour blindness",
    filter: `url(#${visionFilterId("deuteranopia")})`,
  },
  {
    id: "tritanopia",
    label: "Blue-yellow colour blindness",
    filter: `url(#${visionFilterId("tritanopia")})`,
  },
  { id: "achromatopsia", label: "No colour", filter: "grayscale(1)" },
  { id: "blur", label: "Blurred vision", filter: "blur(0.15rem)" },
] as const;

type ViewId = (typeof VIEWS)[number]["id"];

const withNotes = (notes: Record<ViewId, string>): VisionView[] =>
  VIEWS.map((view) => ({ ...view, note: notes[view.id] }));

/** For Joe's made-up site: what his customers notice on it. */
export const joeViews = withNotes({
  normal: "What you see.",
  deuteranopia: "The emergency and regular buttons look the same.",
  tritanopia: "Greens and blues blend together.",
  achromatopsia: "Anything shown only by colour disappears.",
  blur: "Pale grey text goes first.",
});

/**
 * For a real site. We haven't looked at what's in the picture, so each note
 * only says what that kind of vision does, never what's on their page.
 */
export const generalViews = withNotes({
  normal: "What you see.",
  deuteranopia: "Reds and greens can look the same.",
  tritanopia: "Blues and greens can blend together.",
  achromatopsia: "Anything shown only by colour disappears.",
  blur: "Small, pale text goes first.",
});
