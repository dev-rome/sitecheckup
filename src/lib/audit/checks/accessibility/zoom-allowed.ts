import type { Check } from "@/lib/audit/checks/check";
import { viewportContent, viewportSettings } from "@/lib/audit/page/viewport";

/** WCAG 1.4.4: people must be able to enlarge text to at least 200%. */
const MIN_ZOOM = 2;

/**
 * Can visitors pinch to zoom? `user-scalable=no` or a `maximum-scale` under 2
 * stops people with low vision enlarging the page. No viewport setting at all
 * leaves zoom working, so that passes here (phone fit is checked separately).
 */
export const zoomAllowed: Check = {
  id: "zoom-allowed",
  name: "Visitors can zoom in",
  category: "accessibility",
  source: "our-check",
  run(page) {
    const content = viewportContent(page);
    if (content === undefined) {
      return {
        status: "passed",
        title: "Visitors can zoom in",
        details: "No viewport setting, so nothing blocks zooming.",
      };
    }
    const settings = viewportSettings(content);
    const scalable = settings.get("user-scalable");
    const maxScale = Number.parseFloat(settings.get("maximum-scale") ?? "");
    const blocked: string[] = [];
    if (scalable === "no" || scalable === "0") blocked.push("user-scalable=no");
    if (Number.isFinite(maxScale) && maxScale < MIN_ZOOM) {
      blocked.push(`maximum-scale=${settings.get("maximum-scale")}`);
    }

    if (blocked.length === 0) {
      return {
        status: "passed",
        title: "Visitors can zoom in",
        details: `Viewport setting allows zooming: content="${content}".`,
      };
    }
    return {
      status: "serious",
      title: "Zooming is blocked",
      meaning:
        "Visitors with poor eyesight can’t pinch to make the text bigger.",
      fix: "Remove the setting that blocks zoom from the page’s viewport line.",
      details: `Found ${blocked.join(" and ")} in content="${content}". Remove ${blocked.length === 1 ? "it" : "them"}; zoom must reach at least 200%.`,
    };
  },
};
