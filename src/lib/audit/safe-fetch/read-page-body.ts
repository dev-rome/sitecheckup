import type { ReadableStream } from "node:stream/web";
import { AuditFetchError } from "@/lib/audit/safe-fetch/fetch-errors";

/** How much of a page we read before giving up (2 MB). */
export const MAX_PAGE_BYTES = 2 * 1024 * 1024;

/** The charset named in a Content-Type header, if any. */
function charsetFromHeader(contentType: string | null): string | null {
  return /charset\s*=\s*"?([\w-]+)/i.exec(contentType ?? "")?.[1] ?? null;
}

/** The charset a page declares in its first bytes (`<meta charset>`). */
function charsetFromMeta(bytes: Uint8Array): string | null {
  const head = new TextDecoder("latin1").decode(bytes.subarray(0, 1024));
  return /<meta[^>]+charset\s*=\s*["']?([\w-]+)/i.exec(head)?.[1] ?? null;
}

function decoderFor(label: string | null): TextDecoder {
  try {
    return new TextDecoder(label ?? "utf-8");
  } catch {
    return new TextDecoder("utf-8");
  }
}

/**
 * Reads a response body as text, stopping (and throwing "too-large") the
 * moment it passes `maxBytes`, so a huge or endless page can't exhaust memory.
 * Decodes with the header's charset, else the page's own `<meta charset>`,
 * else UTF-8, so non-English pages are read correctly.
 */
export async function readPageBody(
  body: ReadableStream<Uint8Array> | null,
  contentType: string | null,
  maxBytes = MAX_PAGE_BYTES,
): Promise<string> {
  if (!body) return "";
  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new AuditFetchError("too-large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const label = charsetFromHeader(contentType) ?? charsetFromMeta(bytes);
  return decoderFor(label).decode(bytes);
}
