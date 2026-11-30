import { describe, expect, it } from "vitest";
import type { CheckContext } from "@/lib/audit/checks/check";
import { testPage } from "@/lib/audit/page/test-page";
import type { LinkStatus } from "@/lib/audit/safe-fetch/link-checker";
import { workingLinks } from "./working-links";

const works: LinkStatus = { state: "works", status: 200 };
const gone: LinkStatus = {
  state: "broken",
  status: 404,
  reason: "page not found (404)",
};
const refused: LinkStatus = {
  state: "unchecked",
  reason: "the site refused our check (403)",
};

const run = (body: string, results: Record<string, LinkStatus> = {}) => {
  const asked: string[] = [];
  const context: CheckContext = {
    checkLink: async (url) => {
      asked.push(new URL(url).pathname);
      return results[new URL(url).pathname] ?? works;
    },
  };
  return {
    asked,
    result: workingLinks.runAsync(testPage(`<body>${body}</body>`), context),
  };
};

const nav =
  '<a href="/about">About</a><a href="/prices">Prices</a><a href="/old">Old offer</a>';

describe("working-links", () => {
  it("passes when every link works", async () => {
    expect(await run(nav).result).toMatchObject({
      status: "passed",
      details: "3 links to other pages checked.",
    });
  });

  it("names each broken link, where it goes and why", async () => {
    expect(await run(nav, { "/old": gone }).result).toMatchObject({
      status: "warning",
      title: "A link is broken",
      details: "“Old offer” → /old (page not found (404)).",
    });
  });

  it("never counts a refused link as broken, but says so", async () => {
    expect(await run(nav, { "/prices": refused }).result).toMatchObject({
      status: "passed",
      details: "2 links to other pages checked. 1 link couldn’t be checked.",
    });
  });

  it("can't tell when the site refuses every check", async () => {
    const all = { "/about": refused, "/prices": refused, "/old": refused };
    expect((await run(nav, all).result).status).toBe("cannot-tell");
  });

  it("checks at most 20 links and says how many there were", async () => {
    const many = Array.from(
      { length: 30 },
      (_, i) => `<a href="/p${i}">Page ${i}</a>`,
    ).join("");
    const { asked, result } = run(many);
    expect(await result).toMatchObject({
      details: "20 links to other pages checked (the first 20 of 30).",
    });
    expect(asked).toHaveLength(20);
  });

  it("passes a page with no links to other pages", async () => {
    expect(await run("<p>Just one page.</p>").result).toMatchObject({
      status: "passed",
      details: "There are no links to other pages on this site.",
    });
  });
});
