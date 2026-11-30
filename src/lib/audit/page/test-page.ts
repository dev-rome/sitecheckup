import type { AuditPage } from "@/lib/audit/page/audit-page";
import { readPage } from "@/lib/audit/page/audit-page";

/**
 * Test helper: an `AuditPage` from saved HTML, as if fetched from `url`.
 * Lets every check be tested on sample pages without touching the internet.
 */
export function testPage(
  html: string,
  url = "https://joesplumbing.com/",
  headers: Record<string, string> = {},
  checkedAt = new Date("2026-11-30T12:00:00Z"),
): AuditPage {
  return readPage(
    {
      requestedUrl: url,
      finalUrl: url,
      status: 200,
      contentType: "text/html; charset=utf-8",
      html,
      redirects: [],
      headers,
      elapsedMs: 0,
    },
    checkedAt,
  );
}
