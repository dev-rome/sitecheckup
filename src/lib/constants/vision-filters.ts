/**
 * Colour-blindness simulation matrices for SVG <feColorMatrix>, from the
 * approved design concept. Used by the home teaser and the report's simulator.
 */
export const VISION_FILTERS = {
  protanopia: "0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0",
  deuteranopia: "0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0",
  tritanopia: "0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0",
} as const;

export type VisionFilter = keyof typeof VISION_FILTERS;

/** The id an SVG filter gets in the page, for `filter: url(#…)`. */
export const visionFilterId = (filter: VisionFilter) => `vision-${filter}`;
