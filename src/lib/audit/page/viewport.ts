import type { AuditPage } from "@/lib/audit/page/audit-page";

/** The page's viewport `content`, e.g. "width=device-width, initial-scale=1". */
export function viewportContent(page: AuditPage): string | undefined {
  return page.$('meta[name="viewport" i]').first().attr("content");
}

/** Reads viewport content into a map of lower-cased keys and values. */
export function viewportSettings(content: string): Map<string, string> {
  return new Map(
    content
      .split(/[,;]/)
      .map((pair) => pair.split("=").map((s) => s.trim().toLowerCase()))
      .filter(([key]) => key)
      .map(([key, value = ""]) => [key, value]),
  );
}
