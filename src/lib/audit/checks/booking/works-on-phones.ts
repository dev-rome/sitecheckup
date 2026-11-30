import { cannotTell, type Check } from "@/lib/audit/checks/check";

/** The viewport line every phone-friendly page has. */
const RECOMMENDED =
  '<meta name="viewport" content="width=device-width, initial-scale=1">';

/** Reads `width=device-width, initial-scale=1` style content into a map. */
function viewportSettings(content: string): Map<string, string> {
  return new Map(
    content
      .split(/[,;]/)
      .map((pair) => pair.split("=").map((s) => s.trim().toLowerCase()))
      .filter(([key]) => key)
      .map(([key, value = ""]) => [key, value]),
  );
}

/**
 * Does the page tell phones to fit it to the screen? Without a viewport
 * setting (or with a fixed pixel width), phones show a shrunken desktop page.
 * Zooming is a separate accessibility check.
 */
export const worksOnPhones: Check = {
  id: "works-on-phones",
  category: "booking",
  source: "our-check",
  run(page) {
    const content = page.$('meta[name="viewport" i]').first().attr("content");
    if (content === undefined) {
      if (page.scriptBuilt) {
        return cannotTell(
          "This page sets itself up using scripts, which we don’t run.",
        );
      }
      return {
        status: "serious",
        title: "Not set up for phone screens",
        meaning:
          "Phones show a shrunken desktop page that visitors have to pinch and zoom to read.",
        fix: "Add a viewport setting to the page so it fits phone screens.",
        details: `No viewport setting found. Add ${RECOMMENDED} inside the page’s <head>.`,
      };
    }
    const width = viewportSettings(content).get("width");
    if (width && width !== "device-width") {
      return {
        status: "warning",
        title: "Fixed to one screen width",
        meaning: `The page is set to ${width} pixels wide, so it won’t fit most phones properly.`,
        fix: "Set the viewport width to the device’s width.",
        details: `Found content="${content}". Use ${RECOMMENDED} instead.`,
      };
    }
    return {
      status: "passed",
      title: "Works on phone screens",
      details: `Viewport setting: content="${content}".`,
    };
  },
};
