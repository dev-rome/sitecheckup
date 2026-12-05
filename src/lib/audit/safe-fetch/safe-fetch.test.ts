import { afterEach, describe, expect, it, vi } from "vitest";
import { AuditFetchError } from "./fetch-errors";
import { fetchPage } from "./safe-fetch";
import { startServer, testOptions } from "./test-server";

let close: (() => Promise<void>) | undefined;
afterEach(async () => close?.());

const html = (body: string) =>
  `<!doctype html><html><body>${body}</body></html>`;
const problemOf = async (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (error) => (error as AuditFetchError).problem ?? String(error),
  );

describe("fetchPage: normal pages", () => {
  it("fetches an HTML page", async () => {
    const server = await startServer((_, res) => {
      res
        .writeHead(200, { "content-type": "text/html; charset=utf-8" })
        .end(html("Hello"));
    });
    close = server.close;
    const page = await fetchPage(server.url(), testOptions);
    expect(page.status).toBe(200);
    expect(page.html).toContain("Hello");
    expect(page.redirects).toEqual([]);
    expect(page.finalUrl).toBe(server.url());
  });

  it("follows redirects and records each hop", async () => {
    const server = await startServer((req, res) => {
      if (req.url === "/") return res.writeHead(301, { location: "/a" }).end();
      if (req.url === "/a") return res.writeHead(302, { location: "/b" }).end();
      res.writeHead(200, { "content-type": "text/html" }).end(html("Final"));
    });
    close = server.close;
    const page = await fetchPage(server.url(), testOptions);
    expect(page.redirects).toEqual([server.url("/a"), server.url("/b")]);
    expect(page.finalUrl).toBe(server.url("/b"));
  });

  it("decodes the page's own charset", async () => {
    const server = await startServer((_, res) => {
      res.writeHead(200, { "content-type": "text/html" });
      res.end(
        Buffer.concat([
          Buffer.from('<meta charset="windows-1252"><p>Caf'),
          Buffer.from([0xe9]),
          Buffer.from("</p>"),
        ]),
      );
    });
    close = server.close;
    expect((await fetchPage(server.url(), testOptions)).html).toContain("Café");
  });
});

describe("fetchPage: limits and errors", () => {
  it.each([
    [404, "http-error"],
    [500, "http-error"],
    [403, "blocked"],
    [429, "blocked"],
  ])("turns a %i into %s", async (status, problem) => {
    const server = await startServer((_, res) =>
      res.writeHead(status).end("no"),
    );
    close = server.close;
    expect(await problemOf(fetchPage(server.url(), testOptions))).toBe(problem);
  });

  it("turns away anything that isn't HTML", async () => {
    const server = await startServer((_, res) => {
      res.writeHead(200, { "content-type": "application/pdf" }).end("%PDF");
    });
    close = server.close;
    expect(await problemOf(fetchPage(server.url(), testOptions))).toBe(
      "not-html",
    );
  });

  it("stops reading a page that's too large", async () => {
    const server = await startServer((_, res) => {
      res.writeHead(200, { "content-type": "text/html" }).end("x".repeat(5000));
    });
    close = server.close;
    const options = { ...testOptions, maxBytes: 1000 };
    expect(await problemOf(fetchPage(server.url(), options))).toBe("too-large");
  });

  it("gives up on a slow site", async () => {
    const server = await startServer(() => {
      /* never answers */
    });
    close = server.close;
    const options = { ...testOptions, timeoutMs: 300 };
    expect(await problemOf(fetchPage(server.url(), options))).toBe("timeout");
  });

  it("retries once when a connection drops, then succeeds", async () => {
    let calls = 0;
    const server = await startServer((req, res) => {
      if (++calls === 1) return req.socket.destroy();
      res.writeHead(200, { "content-type": "text/html" }).end(html("Back"));
    });
    close = server.close;
    const page = await fetchPage(server.url(), testOptions);
    expect(page.html).toContain("Back");
    expect(calls).toBe(2);
  });

  it("calls a site unreachable only when it drops twice, and logs why", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    let calls = 0;
    const server = await startServer((req) => {
      calls++;
      req.socket.destroy();
    });
    close = server.close;
    expect(await problemOf(fetchPage(server.url(), testOptions))).toBe(
      "unreachable",
    );
    expect(calls).toBe(2);
    expect(warn).toHaveBeenCalledWith(
      "Couldn’t sort a network failure:",
      expect.arrayContaining([expect.any(String)]),
    );
    warn.mockRestore();
  });

  it("reports a name that doesn't exist", async () => {
    expect(await problemOf(fetchPage("http://nowhere.com/", testOptions))).toBe(
      "not-found",
    );
  });
});
