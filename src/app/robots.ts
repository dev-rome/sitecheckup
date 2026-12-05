import type { MetadataRoute } from "next";
import { site } from "@/lib/constants/site";

/**
 * Search engines may read every page but not the API, so rendering a page
 * never starts a real check. /check isn't blocked here: it carries its own
 * noindex tag, which crawlers can only see if they're allowed to fetch it.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
