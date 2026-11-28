import type { CSSProperties } from "react";
import { gradeFor } from "@/lib/grade";
import { statusFor, type StatusLevel } from "@/lib/status";

export const STATUS_COLOR: Record<StatusLevel, string> = {
  good: "#15803D",
  fair: "#B45309",
  poor: "#B42318",
};

/** Letter grade inside a ring that fills to the overall score. */
export function GradeRing({
  score,
  size = "lg",
}: {
  score: number;
  size?: "md" | "lg";
}) {
  const grade = gradeFor(score);
  const { level } = statusFor(score);
  const outer = size === "lg" ? "size-28 sm:size-32" : "size-28";
  const inner =
    size === "lg" ? "size-[5.5rem] sm:size-[6.25rem]" : "size-[5.5rem]";

  return (
    <div
      role="img"
      aria-label={`Grade ${grade}, overall score ${score} out of 100`}
      className={`grade-ring flex flex-none items-center justify-center rounded-full ${outer}`}
      style={
        {
          "--ring": score,
          "--ring-color": STATUS_COLOR[level],
        } as CSSProperties
      }
    >
      <div
        className={`flex flex-col items-center justify-center rounded-full bg-white ${inner}`}
      >
        <span className="font-display text-[2.5rem] leading-none font-bold sm:text-[2.75rem]">
          {grade}
        </span>
        <span className="text-[13px] text-muted">{score} / 100</span>
      </div>
    </div>
  );
}
