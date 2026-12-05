import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { buildReport } from "./build-report";
import { allChecks } from "./checks";
import { googleChecks } from "./checks/google";
import w3cBefore from "./pagespeed/fixtures/w3c-before.json";
import type { PageSpeedOutcome } from "./pagespeed/pagespeed-client";
import { readPageSpeedResult } from "./pagespeed/read-result";
import { AuditFetchError } from "./safe-fetch/fetch-errors";
import { startServer, testOptions } from "./safe-fetch/test-server";

const HOME = `<!doctype html><html lang="en"><head><title>Pipe Pros</title>
<meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body><main><h1>Pipe Pros</h1><a href="/contact">Book now</a>
<p>Call <a href="tel:5551234567">555 123 4567</a></p></main></body></html>`;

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

const GOOGLE_OK: PageSpeedOutcome = {
  ok: true,
  result: readPageSpeedResult(w3cBefore),
};
const GOOGLE_BUSY: PageSpeedOutcome = {
  ok: false,
  problem: "quota",
  reason: "Google’s checks are busy right now (daily limit reached).",
};

const build = (google: PageSpeedOutcome, path = "/") =>
  buildReport(server.url(path), {
    businessType: "home-services",
    checkedAt: new Date("2026-12-03T12:00:00Z"),
    fetch: testOptions,
    google: async () => google,
  });

describe("buildReport", () => {
  it("accounts for every one of our checks and Google's exactly once", async () => {
    const report = await build(GOOGLE_OK);
    const ids = [...report.findings, ...report.notChecked].map((r) => r.id);
    expect(ids.sort()).toEqual(
      [...allChecks, ...googleChecks].map((c) => c.id).sort(),
    );
  });

  it("puts findings in report order, Speed first", async () => {
    const report = await build(GOOGLE_OK);
    expect(report.findings[0].category).toBe("speed");
    expect(report.findings.at(-1)?.category).toBe("trust");
  });

  it("works out the grade, estimate and text from what was found", async () => {
    const report = await build(GOOGLE_OK);
    expect(report.categories).toHaveLength(5);
    expect(report.grade.score).toEqual(expect.any(Number));
    expect(report.grade.letter).toMatch(/^[A-F]$/);
    expect(report.revenue).toMatchObject({ visitorsPerMonth: 400 });
    expect(report.businessType).toBe("Home services");
    expect(report.summary).toMatch(/Start with:|No problems found/);
    expect(report.google).toEqual({
      ran: true,
      lighthouseVersion: "13.6.0",
      screenshot: null,
    });
  });

  it("goes ahead without Google, saying why, when Google's test fails", async () => {
    const report = await build(GOOGLE_BUSY);
    expect(report.google).toEqual({ ran: false, reason: GOOGLE_BUSY.reason });
    expect(report.categories.find((c) => c.id === "speed")?.score).toBeNull();
    expect(report.grade.missing).toEqual(["speed"]);
    expect(report.grade.score).toEqual(expect.any(Number));
    const googleIds = googleChecks.map((c) => c.id);
    expect(
      report.notChecked.filter((n) => googleIds.includes(n.id)),
    ).toHaveLength(googleIds.length);
  });

  it("throws when our own fetch fails, and stops Google's test", async () => {
    let signal: AbortSignal | undefined;
    const google = vi.fn(
      async (_input: string, options: { signal?: AbortSignal }) => {
        signal = options.signal;
        return GOOGLE_BUSY;
      },
    );
    await expect(
      buildReport(server.url("/missing"), { fetch: testOptions, google }),
    ).rejects.toBeInstanceOf(AuditFetchError);
    expect(signal?.aborted).toBe(true);
  });

  it("reports each part as it finishes, ours before a slower Google", async () => {
    const steps: string[] = [];
    let oursDone = () => {};
    const ours = new Promise<void>((resolve) => (oursDone = resolve));
    await buildReport(server.url("/"), {
      fetch: testOptions,
      // Google finishes only after our checks have, whatever the timing.
      google: async () => {
        await ours;
        return GOOGLE_OK;
      },
      onProgress: (step) => {
        steps.push(step);
        if (step === "our-checks") oursDone();
      },
    });
    expect(steps).toEqual(["our-checks", "google"]);
  });

  it("passes the caller's stop signal on to Google's test", async () => {
    const leave = new AbortController();
    let signal: AbortSignal | undefined;
    const report = buildReport(server.url("/"), {
      fetch: testOptions,
      signal: leave.signal,
      google: async (_input, options) => {
        signal = options.signal;
        return GOOGLE_BUSY;
      },
    });
    leave.abort();
    await report;
    expect(signal?.aborted).toBe(true);
  });

  it("uses 'Other local business' when no type is given", async () => {
    const report = await buildReport(server.url("/"), {
      fetch: testOptions,
      google: async () => GOOGLE_OK,
    });
    expect(report.businessType).toBe("Other local business");
  });
});
