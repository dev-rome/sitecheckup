import { delayStyle } from "@/lib/motion";

const FIRST_WORD_S = 0.1;

interface AnimatedHeadlineProps {
  as: "h1" | "h2";
  id?: string;
  /** Words that rise in one by one. */
  lead: string[];
  /** The closing phrase: rises in last, then tints light blue. */
  highlight: string;
  /** Seconds between words. */
  stagger: number;
  /** When the highlight turns light blue, in seconds. */
  tintAt: number;
  className?: string;
}

/**
 * A headline revealed word by word whose closing phrase then tints light blue
 * (hero and final call). Words are plain inline spans, so screen readers read
 * one sentence.
 */
export function AnimatedHeadline({
  as: Tag,
  id,
  lead,
  highlight,
  stagger,
  tintAt,
  className = "",
}: AnimatedHeadlineProps) {
  return (
    <Tag id={id} className={className}>
      {lead.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span
            className="animate-word"
            style={delayStyle(FIRST_WORD_S + i * stagger)}
          >
            {word}
          </span>{" "}
        </span>
      ))}
      <span
        className="animate-tint"
        style={delayStyle(FIRST_WORD_S + lead.length * stagger, tintAt)}
      >
        {highlight}
      </span>
    </Tag>
  );
}
