/** Roughly 300 KB of image. Google's phone screenshot is usually under 60 KB. */
export const MAX_SCREENSHOT_LENGTH = 400_000;

/** Only an inline image: never a link that would make the page fetch something. */
const IMAGE_DATA_URL = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/;

/**
 * The phone screenshot Google took at the end of its test (the first screen
 * of the page), for the simulator. Anything that isn't a small inline image
 * is dropped, so the page never shows or loads something we didn't expect.
 */
export function readScreenshot(audits: Record<string, unknown>): string | null {
  const audit = audits["final-screenshot"] as
    { details?: { data?: unknown } } | undefined;
  const data = audit?.details?.data;
  return typeof data === "string" &&
    data.length <= MAX_SCREENSHOT_LENGTH &&
    IMAGE_DATA_URL.test(data)
    ? data
    : null;
}
