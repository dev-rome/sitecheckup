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
  /** When the page was checked, for date-based checks like the copyright year. */
  checkedAt: Date;
}

/** Below this much readable text, a page may be waiting for scripts. */
const MIN_TEXT_CHARS = 200;

/** Where script frameworks mount the page (React, Vue, Next, Nuxt, Svelte, Angular). */
const APP_ROOTS =
  "#root, #app, #__next, #__nuxt, #svelte, [data-reactroot], app-root";

/**
 * Real signs a page builds itself with scripts: an empty app container, or a
 * notice asking visitors to turn JavaScript on. A small page with a tracking
 * script is just a small page.
 */
function isScriptBuilt($: CheerioAPI, text: string): boolean {
  if (text.length >= MIN_TEXT_CHARS) return false;
  const emptyRoot = $(APP_ROOTS)
    .toArray()
    .some((el) => $(el).text().trim() === "");
  const asksForJs = /javascript/i.test($("noscript").text());
  return emptyRoot || asksForJs;
}

const NOT_VISIBLE = "script, style, noscript, template, svg";

/** Elements a browser shows on their own line, so their words never run together. */
const BLOCKS =
  "address, article, aside, blockquote, br, dd, div, dl, dt, figcaption, footer, form, h1, h2, h3, h4, h5, h6, header, hr, li, main, nav, ol, option, p, section, table, td, th, tr, ul";

/**
 * Parses the page with the HTML standard's own rules (cheerio's default
 * parse5), so checks see the same structure a browser builds, even from
 * messy markup. `baseURI` makes relative links resolve against the real page.
 */
export function readPage(
  fetched: FetchedPage,
  checkedAt: Date = new Date(),
): AuditPage {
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
    scriptBuilt: isScriptBuilt($, text),
    headers: fetched.headers,
    fetched,
    checkedAt,
  };
}
