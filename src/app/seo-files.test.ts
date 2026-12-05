import { describe, expect, it } from "vitest";
import { site } from "@/lib/constants/site";
import robots from "./robots";
import sitemap from "./sitemap";

describe("robots", () => {
  it("keeps crawlers out of the API only", () => {
    expect(robots().rules).toEqual({
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    });
  });

  it("points to the sitemap on the live site", () => {
    expect(robots().sitemap).toBe(`${site.url}/sitemap.xml`);
  });
});

describe("sitemap", () => {
  it("lists the home page and the sample report", () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      site.url,
      `${site.url}/report`,
    ]);
  });
});
