import type { MetadataRoute } from "next";
import { site } from "@/lib/constants/site";

/**
 * The pages worth finding in search: home and the sample report. No
 * lastModified, because we'd only be guessing; search engines see changes
 * when they visit.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: site.url }, { url: `${site.url}/report` }];
}
