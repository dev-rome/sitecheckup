import { GENERIC_ERROR, type AuditEvent } from "@/lib/audit/audit-event";

/**
 * Vercel's firewall answers 429 with its own body, so the words are ours.
 * They state the rule (5 checks every 10 minutes), not how many this visitor
 * ran or when the block lifts: the page can't know either. Our own daily
 * limit also answers 429, with its own words, which are shown instead.
 */
export const RATE_LIMITED =
  "You’ve reached the limit of 5 checks every 10 minutes. Please wait a few minutes and try again.";

const failed = (message = GENERIC_ERROR): AuditEvent => ({
  type: "error",
  message,
});

function isAuditEvent(value: unknown): value is AuditEvent {
  const type = (value as { type?: unknown } | null)?.type;
  return type === "progress" || type === "report" || type === "error";
}

function parseLine(text: string): AuditEvent {
  try {
    const value: unknown = JSON.parse(text);
    return isAuditEvent(value) ? value : failed();
  } catch {
    return failed();
  }
}

/**
 * The events in a newline-delimited JSON body, as each line arrives. A line
 * that isn't one of ours ends the stream with a generic error. Whenever
 * reading stops (an error, or the caller has what it needs), the stream is
 * closed.
 */
export async function* auditEvents(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<AuditEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const lines = done ? [buffer] : buffer.split("\n");
      buffer = done ? "" : (lines.pop() ?? "");
      for (const text of lines) {
        if (!text.trim()) continue;
        const event = parseLine(text);
        yield event;
        if (event.type === "error") return;
      }
      if (done) return;
    }
  } finally {
    await reader.cancel();
  }
}

/** Words for a refused request: ours when the body is ours, else plain ones. */
export async function errorMessageFor(response: Response): Promise<string> {
  const fallback = response.status === 429 ? RATE_LIMITED : GENERIC_ERROR;
  try {
    const body: unknown = await response.json();
    if (isAuditEvent(body) && body.type === "error") return body.message;
  } catch {
    // Not JSON: a timeout or error page from the platform.
  }
  return fallback;
}

/** What the check page sends. Numbers it couldn't read go as typed (see `amountFrom`). */
export interface AuditRequestBody {
  site: string;
  type?: string;
  visitors?: number | string;
  value?: number | string;
}

interface RunOptions {
  signal: AbortSignal;
  onEvent: (event: AuditEvent) => void;
  /** For tests. */
  fetchImpl?: typeof fetch;
}

/**
 * Starts an audit and passes on each event. It always ends with a report or
 * an error, unless the visitor left (the signal aborted), when it says nothing.
 */
export async function runAudit(
  request: AuditRequestBody,
  { signal, onEvent, fetchImpl = fetch }: RunOptions,
): Promise<void> {
  try {
    const response = await fetchImpl("/api/audit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(request),
      signal,
    });
    if (!response.ok || !response.body) {
      onEvent(failed(await errorMessageFor(response)));
      return;
    }
    for await (const event of auditEvents(response.body)) {
      onEvent(event);
      if (event.type !== "progress") return;
    }
    onEvent(failed());
  } catch {
    if (!signal.aborted) onEvent(failed());
  }
}
