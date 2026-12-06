import { describe, expect, it, vi } from "vitest";
import { GENERIC_ERROR, type AuditEvent } from "./audit-event";
import {
  RATE_LIMITED,
  auditEvents,
  errorMessageFor,
  runAudit,
} from "./read-audit-stream";

/** A body that arrives in the given chunks, as a slow network would send it. */
function chunked(...chunks: string[]): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  return new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

async function collect(body: ReadableStream<Uint8Array>) {
  const events: AuditEvent[] = [];
  for await (const event of auditEvents(body)) events.push(event);
  return events;
}

const line = (event: AuditEvent) => `${JSON.stringify(event)}\n`;

describe("auditEvents", () => {
  it("reads one event per line, even when a line is split across chunks", async () => {
    const text = line({ type: "progress", step: "our-checks" });
    const events = await collect(
      chunked(
        text.slice(0, 10),
        text.slice(10),
        line({ type: "error", message: "Nope." }),
      ),
    );
    expect(events).toEqual([
      { type: "progress", step: "our-checks" },
      { type: "error", message: "Nope." },
    ]);
  });

  it("turns a line that isn't ours into a generic error and stops", async () => {
    const events = await collect(
      chunked("<html>\n", line({ type: "progress", step: "google" })),
    );
    expect(events).toEqual([{ type: "error", message: GENERIC_ERROR }]);
  });
});

describe("errorMessageFor", () => {
  it("explains Vercel's rate limit, whose body isn't ours", async () => {
    const response = Response.json(
      { error: { code: "429", message: "Too Many Requests", id: "x" } },
      { status: 429 },
    );
    expect(await errorMessageFor(response)).toBe(RATE_LIMITED);
  });

  it("shows our own words when our daily limit says no", async () => {
    const message =
      "You’ve used today’s 10 free checks. You can run more in about 6 hours.";
    const response = Response.json(
      { type: "error", message },
      { status: 429, headers: { "retry-after": "21600" } },
    );
    expect(await errorMessageFor(response)).toBe(message);
  });

  it("passes on our own error message", async () => {
    const response = Response.json(
      { type: "error", message: "Enter your website’s address." },
      { status: 400 },
    );
    expect(await errorMessageFor(response)).toBe(
      "Enter your website’s address.",
    );
  });

  it("gives a generic message for anything else, such as a timeout page", async () => {
    const response = new Response("<html>Gateway Timeout</html>", {
      status: 504,
    });
    expect(await errorMessageFor(response)).toBe(GENERIC_ERROR);
  });
});

describe("runAudit", () => {
  const request = { site: "pipepros.com", type: "home-services" };

  function run(fetchImpl: typeof fetch, signal = new AbortController().signal) {
    const events: AuditEvent[] = [];
    return runAudit(request, {
      signal,
      onEvent: (e) => events.push(e),
      fetchImpl,
    }).then(() => events);
  }

  it("posts the request and passes on each event", async () => {
    const fetchImpl = vi.fn<typeof fetch>(
      async () =>
        new Response(
          chunked(
            line({ type: "progress", step: "google" }),
            line({ type: "error", message: "We couldn’t find that website." }),
          ),
        ),
    );
    const events = await run(fetchImpl);
    expect(fetchImpl).toHaveBeenCalledWith(
      "/api/audit",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify(request),
      }),
    );
    expect(events.map((e) => e.type)).toEqual(["progress", "error"]);
  });

  it("says so when the stream ends without a report", async () => {
    const events = await run(
      async () =>
        new Response(chunked(line({ type: "progress", step: "google" }))),
    );
    expect(events.at(-1)).toEqual({ type: "error", message: GENERIC_ERROR });
  });

  it("explains a refused request", async () => {
    const events = await run(
      async () => new Response("Too Many Requests", { status: 429 }),
    );
    expect(events).toEqual([{ type: "error", message: RATE_LIMITED }]);
  });

  it("gives a generic error when the connection fails", async () => {
    const events = await run(async () => {
      throw new TypeError("Failed to fetch");
    });
    expect(events).toEqual([{ type: "error", message: GENERIC_ERROR }]);
  });

  it("stays quiet once the visitor has left", async () => {
    const controller = new AbortController();
    controller.abort();
    const events = await run(async () => {
      throw new DOMException("Aborted", "AbortError");
    }, controller.signal);
    expect(events).toEqual([]);
  });
});
