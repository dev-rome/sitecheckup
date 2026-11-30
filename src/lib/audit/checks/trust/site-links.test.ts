import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { siteLinks } from "./site-links";

const links = (body: string, url = "https://joesplumbing.com/") =>
  siteLinks(testPage(`<body>${body}</body>`, url)).map((l) => l.url);

describe("siteLinks", () => {
  it("keeps links to other pages on the same site, once each, in order", () => {
    expect(
      links(
        '<a href="/about">About</a><a href="https://www.joesplumbing.com/prices">Prices</a><a href="/about#team">Team</a>',
      ),
    ).toEqual([
      "https://joesplumbing.com/about",
      "https://www.joesplumbing.com/prices",
    ]);
  });

  it.each([
    '<a href="tel:+15550142234">Call</a>',
    '<a href="mailto:joe@joesplumbing.com">Email</a>',
    '<a href="javascript:void(0)">Menu</a>',
    '<a href="https://facebook.com/joes">Facebook</a>',
    '<a href="#top">Top</a>',
    '<a href="/">Home</a>',
  ])("skips %s", (html) => {
    expect(links(html)).toEqual([]);
  });

  it("names each link by its text for the evidence", () => {
    const [link] = siteLinks(
      testPage('<body><a href="/about">About   us</a></body>'),
    );
    expect(link.text).toBe("About us");
  });
});
