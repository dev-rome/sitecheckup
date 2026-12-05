import { afterEach, describe, expect, it, vi } from "vitest";
import { AuditUrlError } from "./audit-url";
import { GENERIC_ERROR, type AuditEvent } from "./audit-event";
import { auditStream } from "./audit-stream";
import type { SiteReport } from "./build-report";
import { AuditFetchError } from "./safe-fetch/fetch-errors";

const REPORT = {
  site: "https://pipepros.com/",
  checkedAt: new Date("2026-12-04T09:30:00Z"),
} as SiteReport;

async function lines(stream: ReadableStream<Uint8Array>) {
  const text = await new Response(stream).text();
  return text
    .trimEnd()
    .split("\n")
    .map((line) => JSON.parse(line) as AuditEvent);
}

afterEach(() => vi.restoreAllMocks());

describe("auditStream", () => {
  it("sends each finished step, then the report with its time as text", async () => {
    const events = await lines(
      auditStream(async (onProgress) => {
        onProgress("our-checks");
        onProgress("google");
        return REPORT;
      }),
    );
    expect(events).toEqual([
      { type: "progress", step: "our-checks" },
      { type: "progress", step: "google" },
      {
        type: "report",
        report: {
          site: "https://pipepros.com/",
          checkedAt: "2026-12-04T09:30:00.000Z",
        },
      },
    ]);
  });

  it("passes on problems with the address or the site in plain words", async () => {
    for (const error of [
      new AuditUrlError("not-public"),
      new AuditFetchError("unreachable"),
    ]) {
      const events = await lines(
        auditStream(async () => {
          throw error;
        }),
      );
      expect(events).toEqual([{ type: "error", message: error.message }]);
    }
  });

  it("hides anything else behind a generic message, and logs it", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const events = await lines(
      auditStream(async () => {
        throw new Error("secret internals");
      }),
    );
    expect(events).toEqual([{ type: "error", message: GENERIC_ERROR }]);
    expect(log).toHaveBeenCalledOnce();
  });

  it("tells the audit to stop when the visitor leaves", async () => {
    let signal: AbortSignal | undefined;
    let finish: (report: SiteReport) => void = () => {};
    const stream = auditStream((_onProgress, stop) => {
      signal = stop;
      return new Promise((resolve) => (finish = resolve));
    });
    await stream.cancel();
    expect(signal?.aborted).toBe(true);
    finish(REPORT);
  });
});
