import { describe, expect, it, vi } from "vitest";
import { pageSpeedRequestUrl, runPageSpeed } from "./pagespeed-client";

const GOOD_BODY = {
  lighthouseResult: {
    categories: { performance: { score: 0.9 } },
    audits: {},
  },
};

const respond = (status: number, body: unknown) =>
  vi.fn(async () => new Response(JSON.stringify(body), { status }));

const googleError = (status: number, message: string) =>
  respond(status, { error: { code: status, message } });

const run = (fetch: typeof globalThis.fetch, input = "pipepros.com") =>
  runPageSpeed(input, { apiKey: "test-key", fetch });

describe("pageSpeedRequestUrl", () => {
  it("asks for a mobile test of performance, accessibility and SEO", () => {
    const url = pageSpeedRequestUrl(new URL("https://pipepros.com/"));
    expect(url.origin + url.pathname).toBe(
      "https://www.googleapis.com/pagespeedonline/v5/runPagespeed",
    );
    expect(url.searchParams.get("url")).toBe("https://pipepros.com/");
    expect(url.searchParams.get("strategy")).toBe("mobile");
    expect(url.searchParams.getAll("category")).toEqual([
      "performance",
      "accessibility",
      "seo",
    ]);
  });
});

describe("runPageSpeed", () => {
  it("returns Google's result", async () => {
    const outcome = await run(respond(200, GOOD_BODY));
    expect(outcome.ok && outcome.result.scores.performance).toBe(90);
  });

  it("sends the key in a header, never in the URL", async () => {
    const fetch = respond(200, GOOD_BODY);
    await run(fetch);
    const [url, init] = fetch.mock.calls[0] as unknown as [URL, RequestInit];
    expect(url.href).not.toContain("test-key");
    expect(init.headers).toMatchObject({ "x-goog-api-key": "test-key" });
  });

  it("checks the address with our own rules before asking Google", async () => {
    const fetch = respond(200, GOOD_BODY);
    const outcome = await run(fetch, "localhost");
    expect(outcome).toMatchObject({ ok: false, problem: "unreachable" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("says it isn't set up when there's no key, without calling Google", async () => {
    const fetch = respond(200, GOOD_BODY);
    vi.stubEnv("PAGESPEED_API_KEY", "");
    const outcome = await runPageSpeed("pipepros.com", { fetch });
    vi.unstubAllEnvs();
    expect(outcome).toMatchObject({ ok: false, problem: "not-configured" });
    expect(fetch).not.toHaveBeenCalled();
  });

  it.each([
    [429, "Quota exceeded for quota metric 'Queries'", "quota"],
    [400, "API key not valid. Please pass a valid API key.", "bad-key"],
    [
      500,
      "Lighthouse returned error: FAILED_DOCUMENT_REQUEST. Lighthouse was unable to reliably load the page you requested.",
      "unreachable",
    ],
    [400, "Lighthouse returned error: DNS_FAILURE.", "unreachable"],
    [500, "Internal error encountered.", "failed"],
  ])("maps a %i (%s) to %s", async (status, message, problem) => {
    const outcome = await run(googleError(status, message));
    expect(outcome).toMatchObject({ ok: false, problem });
  });

  it("refuses a run Lighthouse flagged, saying why", async () => {
    const flagged = {
      lighthouseResult: {
        ...GOOD_BODY.lighthouseResult,
        runtimeError: { code: "NO_FCP" },
      },
    };
    expect(await run(respond(200, flagged))).toEqual({
      ok: false,
      problem: "failed",
      reason: "Google couldn’t test the page (NO_FCP).",
    });
  });

  it("gives up after the time limit", async () => {
    const slow = vi.fn(
      (_url: URL, init?: RequestInit) =>
        new Promise<Response>((_, reject) =>
          init?.signal?.addEventListener("abort", () =>
            reject(init.signal?.reason),
          ),
        ),
    );
    const outcome = await runPageSpeed("pipepros.com", {
      apiKey: "test-key",
      fetch: slow as unknown as typeof fetch,
      timeoutMs: 20,
    });
    expect(outcome).toMatchObject({ ok: false, problem: "timeout" });
  });

  it("never throws on a network failure or a body that isn't JSON", async () => {
    const offline = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await run(offline)).toMatchObject({ problem: "failed" });
    const html = vi.fn(async () => new Response("<html>", { status: 200 }));
    expect(await run(html)).toMatchObject({ problem: "failed" });
  });
});

describe("runPageSpeed when stopped early", () => {
  it("stops waiting for Google and says so", async () => {
    const slow = vi.fn(
      (_url: URL, init?: RequestInit) =>
        new Promise<Response>((_, reject) =>
          init?.signal?.addEventListener("abort", () =>
            reject(init.signal?.reason),
          ),
        ),
    );
    const stop = new AbortController();
    const pending = runPageSpeed("pipepros.com", {
      apiKey: "test-key",
      fetch: slow as unknown as typeof fetch,
      signal: stop.signal,
    });
    stop.abort();
    expect(await pending).toEqual({
      ok: false,
      problem: "failed",
      reason: "Google’s test was stopped.",
    });
  });
});
