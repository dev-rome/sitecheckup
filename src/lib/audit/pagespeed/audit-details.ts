/**
 * The rows of a Lighthouse audit's evidence table (`details.items`), or an
 * empty list when the audit has none. Each check reads the fields it needs.
 */
export function tableItems(details: unknown): unknown[] {
  if (details === null || typeof details !== "object") return [];
  const items = (details as { items?: unknown }).items;
  return Array.isArray(items) ? items : [];
}
