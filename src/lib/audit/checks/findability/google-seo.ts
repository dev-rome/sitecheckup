import { cannotTell, type GoogleCheck } from "@/lib/audit/checks/check";
import { tableItems } from "@/lib/audit/pagespeed/audit-details";
import type { LighthouseAudit } from "@/lib/audit/pagespeed/read-result";

interface SeoAudit {
  id: string;
  /** What a failure means, in plain words. */
  problem: string;
  /** Extra evidence from Google's table, when it helps. */
  evidence?: (audit: LighthouseAudit) => string;
}

/** Up to three distinct link texts Google flagged, e.g. “Click here”. */
function linkTexts(audit: LighthouseAudit): string {
  const texts = tableItems(audit.details)
    .map((item) => (item as { text?: unknown })?.text)
    .filter((text): text is string => typeof text === "string" && text !== "");
  const unique = [...new Set(texts)].slice(0, 3);
  return unique.length ? `: ${unique.map((t) => `“${t}”`).join(", ")}` : "";
}

/**
 * Lighthouse's SEO audits that our own checks don't already cover. The page
 * title, description and image descriptions are left out (our checks report
 * them), so the report never says the same thing twice.
 */
const SEO_AUDITS: SeoAudit[] = [
  { id: "is-crawlable", problem: "Google is told not to list this page" },
  { id: "http-status-code", problem: "The page answers with an error code" },
  {
    id: "link-text",
    problem: "Links say things like “click here” instead of where they go",
    evidence: linkTexts,
  },
  {
    id: "crawlable-anchors",
    problem: "Some links can’t be followed by Google",
  },
  { id: "robots-txt", problem: "The robots.txt file has errors" },
  { id: "hreflang", problem: "The page’s language versions are set up wrong" },
  {
    id: "canonical",
    problem: "The page points Google at a different main address",
  },
];

/** Without this one, the business can't appear in search at all. */
const BLOCKS_LISTING = "is-crawlable";

/** Pass or fail only; "manual" and "not applicable" audits decide nothing. */
const decided = (audit: LighthouseAudit | undefined) =>
  audit?.scoreDisplayMode === "binary" && audit.score !== null;

/**
 * Google's own SEO checks from its test, for the problems that stop pages
 * being found or understood. Audits Google couldn't decide are left out,
 * never counted as a pass.
 */
export const googleSeo: GoogleCheck = {
  id: "google-seo",
  name: "Google can list the page",
  category: "findability",
  source: "lighthouse",
  fromGoogle(result) {
    const checked = SEO_AUDITS.filter((s) => decided(result.audits[s.id]));
    if (checked.length === 0) {
      return cannotTell("Google’s test didn’t run its SEO checks.");
    }
    const failed = checked.filter((s) => result.audits[s.id].score !== 1);
    if (failed.length === 0) {
      return {
        status: "passed",
        title: "Passes Google’s SEO checks",
        details: `${checked.length} of Google’s SEO checks passed (title, description and image descriptions are checked separately).`,
      };
    }

    const blocked = failed.some((s) => s.id === BLOCKS_LISTING);
    const lines = failed.map(
      (s) => `${s.problem}${s.evidence?.(result.audits[s.id]) ?? ""}`,
    );
    return {
      status: blocked ? "serious" : "warning",
      title: blocked
        ? "Google is told not to list this page"
        : `Fails ${failed.length} of Google’s SEO checks`,
      meaning: blocked
        ? "The page tells Google to leave it out of search results, so customers searching for you won’t find it."
        : "Google finds the page harder to read and rank, so fewer people find you in search.",
      fix: blocked
        ? "Remove the “noindex” setting from the page (or its robots.txt), unless hiding it is on purpose."
        : "Fix each problem listed in the details; most are a small change to the page.",
      details: `${lines.join(". ")}.`,
    };
  },
};
