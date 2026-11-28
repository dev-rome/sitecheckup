import type { CSSProperties } from "react";
import { STATUS_COLOR_VAR } from "@/lib/constants/status-styles";
import { gradeFor } from "@/lib/grade";
import { statusFor } from "@/lib/status";

const SIZES = {
  default: {
    ring: "size-28 sm:size-32",
    inner: "size-22 sm:size-25",
    grade: "text-4xl sm:text-5xl",
    score: "text-sm",
  },
  /** Smaller on phones, where the ring sits beside text; full size from `sm`. */
  compact: {
    ring: "size-20 sm:size-28",
    inner: "size-16 sm:size-22",
    grade: "text-3xl sm:text-4xl",
    score: "text-xs sm:text-sm",
  },
} as const;

interface GradeRingProps {
  score: number;
  size?: keyof typeof SIZES;
}

/** Letter grade inside a ring that fills to the overall score. */
export function GradeRing({ score, size = "default" }: GradeRingProps) {
  const grade = gradeFor(score);
  const s = SIZES[size];
  const ringStyle = {
    "--ring": score,
    "--ring-color": STATUS_COLOR_VAR[statusFor(score).level],
  } as CSSProperties;

  return (
    <div
      role="img"
      aria-label={`Grade ${grade}, overall score ${score} out of 100`}
      className={`grade-ring flex flex-none items-center justify-center rounded-full ${s.ring}`}
      style={ringStyle}
    >
      <div
        className={`flex flex-col items-center justify-center rounded-full bg-white ${s.inner}`}
      >
        <span className={`font-display leading-none font-bold ${s.grade}`}>
          {grade}
        </span>
        <span className={`text-muted ${s.score}`}>{score} / 100</span>
      </div>
    </div>
  );
}
