import { load, type CheerioAPI } from "cheerio";
import type { FetchedPage } from "@/lib/audit/safe-fetch/finish-response";

/** A fetched home page, parsed once and shared by every check. */
export interface AuditPage {
  /** Where the page really came from, after redirects. */
  url: URL;
  /** True when the final page was served over https. */
  secure: boolean;
  $: CheerioAPI;
  /** The text a visitor can read (no scripts, styles or hidden templates). */
  text: string;
  /**
   * True when the page arrives nearly empty and relies on scripts to show its
   * content. We don't run scripts, so checks should say "can't tell" here
   * rather than fail the site for content they can't see.
   */
  scriptBuilt: boolean;
  headers: Record<string, string>;
  fetched: FetchedPage;
}

/** Below this much readable text, a page with scripts is treated as script-built. */
const MIN_TEXT_CHARS = 200;

const NOT_VISIBLE = "script, style, noscript, template, svg";

/** Elements a browser shows on their own line, so their words never run together. */
const BLOCKS =
  "address, article, aside, blockquote, br, dd, div, dl, dt, figcaption, footer, form, h1, h2, h3, h4, h5, h6, header, hr, li, main, nav, ol, option, p, section, table, td, th, tr, ul";

/**
 * Parses the page with the HTML standard's own rules (cheerio's default
 * parse5), so checks see the same structure a browser builds, even from
 * messy markup. `baseURI` makes relative links resolve against the real page.
 */
export function readPage(fetched: FetchedPage): AuditPage {
  const url = new URL(fetched.finalUrl);
  const $ = load(fetched.html, { baseURI: url });
  const body = $("body").clone();
  body.find(NOT_VISIBLE).remove();
  body.find(BLOCKS).after(" ");
  const text = body.text().replace(/\s+/g, " ").trim();
  return {
    url,
    secure: url.protocol === "https:",
    $,
    text,
    scriptBuilt: text.length < MIN_TEXT_CHARS && $("script").length > 0,
    headers: fetched.headers,
    fetched,
  };
}
