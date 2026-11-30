import type { AuditPage } from "@/lib/audit/page/audit-page";
import { elementText } from "@/lib/audit/page/element-text";

export interface SiteLink {
  url: string;
  /** What the link says, for the evidence. */
  text: string;
}

const sameSite = (a: URL, b: URL) =>
  a.hostname.replace(/^www\./, "") === b.hostname.replace(/^www\./, "");

/**
 * The page's links to other pages on the same site, once each: no tel:,
 * mailto: or javascript: links, no links to other websites, and no links back
 * to this same page (`#top`). Kept in page order.
 */
export function siteLinks(page: AuditPage): SiteLink[] {
  const here = page.url.href.split("#")[0];
  const seen = new Map<string, SiteLink>();
  page.$("a[href]").each((_, a) => {
    const el = page.$(a);
    let url: URL;
    try {
      url = new URL(el.prop("href") ?? "");
    } catch {
      return;
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") return;
    if (!sameSite(url, page.url)) return;
    url.hash = "";
    if (url.href === here || seen.has(url.href)) return;
    seen.set(url.href, {
      url: url.href,
      text: elementText(el).slice(0, 40) || url.pathname,
    });
  });
  return [...seen.values()];
}
