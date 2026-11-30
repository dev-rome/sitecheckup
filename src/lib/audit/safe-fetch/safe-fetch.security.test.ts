import { afterEach, describe, expect, it } from "vitest";
import { AuditFetchError } from "./fetch-errors";
import { fetchPage } from "./safe-fetch";
import { startServer, testOptions } from "./test-server";

let close: (() => Promise<void>) | undefined;
afterEach(async () => close?.());

const problemOf = async (promise: Promise<unknown>) =>
  promise.then(
    () => null,
    (error) => (error as AuditFetchError).problem ?? String(error),
  );

describe("fetchPage: refuses unsafe destinations", () => {
  it("never connects to a name that points at a private address", async () => {
    expect(
      await problemOf(fetchPage("http://internal.com/", testOptions)),
    ).toBe("not-public");
  });

  it("guards https connections too (TLS takes a different path)", async () => {
    expect(
      await problemOf(fetchPage("https://internal.com/", testOptions)),
    ).toBe("not-public");
  });

  it("guards https with the real address rules and URL checks", async () => {
    const strict = { resolve: testOptions.resolve };
    expect(await problemOf(fetchPage("internal.com", strict))).toBe(
      "not-public",
    );
  });

  it("refuses the cloud metadata address with the real rules", async () => {
    const strict = {
      resolve: testOptions.resolve,
      validateUrl: testOptions.validateUrl,
    };
    expect(await problemOf(fetchPage("http://metadata.com/", strict))).toBe(
      "not-public",
    );
  });

  it("re-checks a redirect to a private address", async () => {
    const server = await startServer((_, res) => {
      res.writeHead(302, { location: "http://internal.com/admin" }).end();
    });
    close = server.close;
    expect(await problemOf(fetchPage(server.url(), testOptions))).toBe(
      "not-public",
    );
  });

  it("refuses a redirect to an address the rules reject", async () => {
    const server = await startServer((_, res) => {
      res.writeHead(302, { location: "file:///etc/passwd" }).end();
    });
    close = server.close;
    expect(await problemOf(fetchPage(server.url(), testOptions))).toBe(
      "bad-redirect",
    );
  });

  it("refuses a number address even if address rules were skipped", async () => {
    const options = { ...testOptions, isBlocked: undefined };
    expect(await problemOf(fetchPage("http://127.0.0.2/", options))).toBe(
      "not-public",
    );
  });

  it("stops after five redirects", async () => {
    let n = 0;
    const server = await startServer((_, res) => {
      res.writeHead(302, { location: `/${++n}` }).end();
    });
    close = server.close;
    expect(await problemOf(fetchPage(server.url(), testOptions))).toBe(
      "too-many-redirects",
    );
  });
});
