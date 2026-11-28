/**
 * Page side margins: 20px on phones, 32px from `sm`, 40px from `lg`.
 * Every full-width band uses this so content never runs to the edge.
 */
export const PAGE_GUTTER = "px-5 sm:px-8 lg:px-10";

/** Centred content column with the shared gutters. */
export const PAGE_CONTAINER = `mx-auto w-full max-w-page ${PAGE_GUTTER}`;
