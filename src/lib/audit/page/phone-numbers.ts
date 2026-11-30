/**
 * US and Canadian phone numbers as people write them: (555) 014-2234,
 * 555-014-2234, 555.014.2234, +1 555 014 2234. The separators are required,
 * so long numbers like order IDs or 2017-2026 date ranges don't count.
 */
const PHONE =
  /(?:\+?1[\s.-]?)?(?:\(\d{3}\)\s?|\b\d{3}[\s.-])\d{3}[\s.-]\d{4}\b/g;

/** The 10 digits that identify a number, ignoring +1 and punctuation. */
export function phoneKey(raw: string): string {
  return raw.replace(/\D/g, "").slice(-10);
}

/** Every distinct phone number in some text, as first written. */
export function findPhoneNumbers(text: string): string[] {
  const seen = new Map<string, string>();
  for (const match of text.matchAll(PHONE)) {
    const key = phoneKey(match[0]);
    if (key.length === 10 && !seen.has(key)) seen.set(key, match[0].trim());
  }
  return [...seen.values()];
}
