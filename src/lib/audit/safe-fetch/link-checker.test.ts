import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createLinkChecker } from "./link-checker";
import { startServer, testOptions } from "./test-server";

let server: Awaited<ReturnType<typeof startServer>>;
const methods: string[] = [];

beforeAll(async () => {
  server = await startServer((req, res) => {
    methods.push(`${req.method} ${req.url}`);
    const routes: Record<string, () => void> = {
      "/ok": () => res.writeHead(200).end(),
      "/gone": () => res.writeHead(404).end(),
      "/broken-server": () => res.writeHead(500).end(),
      "/busy": () => res.writeHead(503).end(),
      "/no-head": () => res.writeHead(req.method === "HEAD" ? 405 : 200).end(),
      "/private": () => res.writeHead(403).end(),
      "/moved": () => res.writeHead(301, { location: "/ok" }).end(),
      "/loop": () => res.writeHead(302, { location: "/loop" }).end(),
      "/internal": () =>
        res.writeHead(302, { location: "http://internal.com/" }).end(),
    };
    (routes[req.url ?? ""] ?? (() => res.writeHead(404).end()))();
  });
});
afterAll(() => server.close());

const check = async (path: string) => {
  const checker = createLinkChecker(testOptions);
  try {
    return await checker.check(server.url(path));
  } finally {
    await checker.close();
  }
};

describe("createLinkChecker", () => {
  it("uses a lightweight HEAD request for a working link", async () => {
    expect(await check("/ok")).toEqual({ state: "works", status: 200 });
    expect(methods).toContain("HEAD /ok");
  });

  it("follows a redirect to a working page", async () => {
    expect((await check("/moved")).state).toBe("works");
  });

  it("falls back to GET when HEAD isn't supported", async () => {
    expect(await check("/no-head")).toEqual({ state: "works", status: 200 });
    expect(methods).toContain("GET /no-head");
  });

  it.each([
    ["/gone", "page not found (404)"],
    ["/broken-server", "server error (500)"],
    ["/loop", "redirects in a loop"],
  ])("reports %s as broken", async (path, reason) => {
    expect(await check(path)).toMatchObject({ state: "broken", reason });
  });

  it("calls a refusal “couldn’t check”, not broken", async () => {
    expect(await check("/private")).toMatchObject({ state: "unchecked" });
  });

  it("calls a temporary 503 “couldn’t check”, not broken", async () => {
    expect(await check("/busy")).toMatchObject({
      state: "unchecked",
      reason: expect.stringContaining("503"),
    });
  });

  it("won't follow a link into a private network", async () => {
    expect(await check("/internal")).toMatchObject({ state: "unchecked" });
  });
});
