import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { auditSite } from "./audit-site";
import { allChecks } from "./checks";
import { AuditFetchError } from "./safe-fetch/fetch-errors";
import { startServer, testOptions } from "./safe-fetch/test-server";

const HOME = `<!doctype html><html lang="en"><head><title>Pipe Pros</title></head>
<body><main><h1>Pipe Pros</h1>
<a href="/contact">Contact</a> <a href="/old-offer">Old offer</a>
</main></body></html>`;

let server: Awaited<ReturnType<typeof startServer>>;

beforeAll(async () => {
  server = await startServer((req, res) => {
    if (req.url === "/" || req.url === "/contact") {
      res.writeHead(200, { "content-type": "text/html" }).end(HOME);
    } else {
      res.writeHead(404).end();
    }
  });
});
afterAll(() => server.close());

const audit = (path = "/") =>
  auditSite(server.url(path), {
    fetch: testOptions,
    checkedAt: new Date("2026-11-30T12:00:00Z"),
  });

describe("auditSite", () => {
  it("accounts for every check exactly once", async () => {
    const result = await audit();
    const ids = [
      ...result.findings.map((f) => f.id),
      ...result.notChecked.map((n) => n.id),
    ];
    expect(ids.sort()).toEqual(allChecks.map((c) => c.id).sort());
  });

  it("checks the page's links over the network", async () => {
    const result = await audit();
    const links = result.findings.find((f) => f.id === "working-links");
    expect(links?.status).not.toBe("passed");
    expect(links?.details).toContain("/old-offer");
  });

  it("reports the page it checked and when", async () => {
    const result = await audit();
    expect(result.url).toBe(server.url("/"));
    expect(result.checkedAt.toISOString()).toBe("2026-11-30T12:00:00.000Z");
  });

  it("throws a fetch error when the page can't be checked", async () => {
    await expect(audit("/missing")).rejects.toBeInstanceOf(AuditFetchError);
  });
});
