import type { Fix } from "@/lib/report";

const START_S = 1.95;
const STAGGER_S = 0.15;
const NUMBER_LAG_S = 0.05;

/** The top fixes inside the hero card, ticking in one after another. */
export function HeroFixes({ fixes }: { fixes: Fix[] }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {fixes.map((fix, i) => {
        const delay = START_S + i * STAGGER_S;
        return (
          <li
            key={fix.title}
            className="flex animate-slide-in items-start gap-2.5 leading-snug"
            style={{ animationDelay: `${delay}s` }}
          >
            <span
              aria-hidden="true"
              className="flex size-6 flex-none animate-pop items-center justify-center rounded-full bg-ink text-xs font-bold text-white"
              style={{ animationDelay: `${delay + NUMBER_LAG_S}s` }}
            >
              {i + 1}
            </span>
            {fix.title}
          </li>
        );
      })}
    </ol>
  );
}
