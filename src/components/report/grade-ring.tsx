import type { CSSProperties } from "react";
import {
  STATUS_COLOR_ON_INK_VAR,
  STATUS_COLOR_VAR,
} from "@/lib/constants/status-styles";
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
  /** The report cover's headline ring. */
  large: {
    ring: "size-24 sm:size-36",
    inner: "size-19 sm:size-28",
    grade: "text-4xl sm:text-5xl",
    score: "text-xs sm:text-sm",
  },
} as const;

/** Colours for a white page or a navy band. */
const TONES = {
  light: {
    inner: "bg-white",
    score: "text-muted",
    color: STATUS_COLOR_VAR,
    track: "var(--color-line)",
  },
  ink: {
    inner: "bg-ink text-white",
    score: "text-line-strong",
    color: STATUS_COLOR_ON_INK_VAR,
    track: "var(--color-line-on-ink)",
  },
} as const;

interface GradeRingProps {
  /** Null shows an empty ring with "–" and "No grade". */
  score: number | null;
  size?: keyof typeof SIZES;
  tone?: keyof typeof TONES;
}

/** Letter grade inside a ring that fills to the overall score. */
export function GradeRing({
  score,
  size = "default",
  tone = "light",
}: GradeRingProps) {
  const s = SIZES[size];
  const t = TONES[tone];
  const ringStyle = {
    "--ring": score ?? 0,
    "--ring-color": score === null ? t.track : t.color[statusFor(score).level],
    "--ring-track": t.track,
  } as CSSProperties;
  const grade = score === null ? "–" : gradeFor(score);
  const label =
    score === null
      ? "No grade: too little could be checked"
      : `Grade ${grade}, overall score ${score} out of 100`;

  return (
    <div
      role="img"
      aria-label={label}
      className={`grade-ring flex flex-none items-center justify-center rounded-full ${s.ring}`}
      style={ringStyle}
    >
      <div
        className={`flex flex-col items-center justify-center rounded-full ${t.inner} ${s.inner}`}
      >
        <span className={`font-display leading-none font-bold ${s.grade}`}>
          {grade}
        </span>
        <span className={`${t.score} ${s.score}`}>
          {score === null ? "No grade" : `${score} / 100`}
        </span>
      </div>
    </div>
  );
}
