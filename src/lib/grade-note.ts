import { CATEGORY_NAMES } from "@/lib/constants/labels";
import { CATEGORY_WEIGHTS } from "@/lib/constants/scoring";
import type { CategoryId } from "@/lib/report";

const COUNT_WORDS = ["no", "one", "two", "three", "four", "five"];

const TOTAL = Object.keys(CATEGORY_WEIGHTS).length;

function joinNames(names: string[]): string {
  return names.length < 2
    ? names.join("")
    : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
}

/**
 * The line under the summary that says what the grade leaves out: nothing
 * when every category was scored. The report must say so when it grades on
 * fewer categories, so nobody mistakes a partial grade for a full one.
 */
export function gradeNote(
  score: number | null,
  leftOut: CategoryId[],
): string | null {
  if (score === null) {
    return "Too little could be checked to grade this site fairly.";
  }
  if (leftOut.length === 0) return null;
  const names = joinNames(leftOut.map((id) => CATEGORY_NAMES[id]));
  const verb = leftOut.length === 1 ? "wasn’t" : "weren’t";
  const others = COUNT_WORDS[TOTAL - leftOut.length];
  return `${names} ${verb} scored, so the grade uses the other ${others} categories.`;
}
