const LEAD = ["See", "what", "your", "website", "is"];
const HIGHLIGHT = "costing you.";
const WORD_STAGGER_S = 0.06;

/**
 * The h1, revealed word by word; "costing you." then tints light blue.
 * Words are plain inline spans, so screen readers read one sentence.
 */
export function HeroHeadline() {
  return (
    <h1 className="font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl">
      {LEAD.map((word, i) => (
        <span key={word}>
          <span
            className="animate-word"
            style={{ animationDelay: `${0.1 + i * WORD_STAGGER_S}s` }}
          >
            {word}
          </span>{" "}
        </span>
      ))}
      <span
        className="animate-tint"
        style={{
          animationDelay: `${0.1 + LEAD.length * WORD_STAGGER_S}s, 1.15s`,
        }}
      >
        {HIGHLIGHT}
      </span>
    </h1>
  );
}
