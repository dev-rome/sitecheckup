/** Digits with optional thousands commas and cents, after an optional "$". */
const AMOUNT = /^\$?\d[\d,]*(\.\d+)?$/;

/**
 * A number from a form field, typed the way people type them ("1,200",
 * "$450"). Blank means no number, so typical numbers are used. Anything else
 * is returned as typed, so the endpoint can say what's wrong with it rather
 * than the number being dropped without a word.
 */
export function amountFrom(text: string | null): number | string | undefined {
  const trimmed = text?.trim() ?? "";
  if (!trimmed) return undefined;
  if (!AMOUNT.test(trimmed)) return trimmed;
  return Number(trimmed.replace(/[$,]/g, ""));
}
