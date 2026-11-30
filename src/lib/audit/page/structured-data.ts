import type { AuditPage } from "@/lib/audit/page/audit-page";

/** One schema.org item from the page's JSON-LD, e.g. { "@type": "Plumber", … }. */
export type SchemaItem = Record<string, unknown>;

export interface StructuredData {
  items: SchemaItem[];
  /** JSON-LD blocks that couldn't be read (broken JSON). */
  brokenBlocks: number;
}

/** Every object in a JSON-LD value, including those inside @graph and arrays. */
function flatten(value: unknown): SchemaItem[] {
  if (Array.isArray(value)) return value.flatMap(flatten);
  if (!value || typeof value !== "object") return [];
  const item = value as SchemaItem;
  return [item, ...flatten(item["@graph"])];
}

/**
 * Reads the page's JSON-LD (`<script type="application/ld+json">`), the format
 * Google recommends for business details. Broken blocks are counted, not
 * guessed at, so a check can say "your business details are there but broken".
 */
export function readStructuredData(page: AuditPage): StructuredData {
  const result: StructuredData = { items: [], brokenBlocks: 0 };
  page.$('script[type="application/ld+json" i]').each((_, el) => {
    const raw = page
      .$(el)
      .text()
      .replace(/^\s*<!\[CDATA\[|\]\]>\s*$/g, "");
    try {
      result.items.push(...flatten(JSON.parse(raw)));
    } catch {
      result.brokenBlocks += 1;
    }
  });
  return result;
}

/** An item's types as plain names: "https://schema.org/Plumber" → "Plumber". */
export function typesOf(item: SchemaItem): string[] {
  const raw = item["@type"];
  const list = Array.isArray(raw) ? raw : [raw];
  return list
    .filter((t): t is string => typeof t === "string")
    .map((t) => t.replace(/^https?:\/\/schema\.org\//i, ""));
}
