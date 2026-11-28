import type { CSSProperties } from "react";
import { STATUS_COLOR_VAR } from "@/lib/constants/status-styles";
import { gradeFor } from "@/lib/grade";
import { statusFor } from "@/lib/status";

/** Letter grade inside a ring that fills to the overall score. */
export function GradeRing({ score }: { score: number }) {
  const grade = gradeFor(score);
  const ringStyle = {
    "--ring": score,
    "--ring-color": STATUS_COLOR_VAR[statusFor(score).level],
  } as CSSProperties;

  return (
    <div
      role="img"
      aria-label={`Grade ${grade}, overall score ${score} out of 100`}
      className="grade-ring flex size-28 flex-none items-center justify-center rounded-full sm:size-32"
      style={ringStyle}
    >
      <div className="flex size-22 flex-col items-center justify-center rounded-full bg-white sm:size-25">
        <span className="font-display text-4xl leading-none font-bold sm:text-5xl">
          {grade}
        </span>
        <span className="text-sm text-muted">{score} / 100</span>
      </div>
    </div>
  );
}
