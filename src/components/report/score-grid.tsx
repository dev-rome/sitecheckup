import { STATUS_COLOR } from "@/components/grade-ring";
import { SOURCE_LABELS, type Category } from "@/lib/report";
import { statusFor } from "@/lib/status";

/** Five category scores. Compact rows on phones, cards with bars from 640px. */
export function ScoreGrid({ categories }: { categories: Category[] }) {
  return (
    <section aria-labelledby="scores" className="flex flex-col gap-3.5">
      <h2
        id="scores"
        className="font-display text-lg font-bold sm:text-[1.375rem]"
      >
        Scores by category
      </h2>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-[repeat(auto-fit,minmax(190px,1fr))] sm:gap-3.5">
        {categories.map((c, i) => {
          const status = statusFor(c.score);
          const color = STATUS_COLOR[status.level];
          return (
            <li
              key={c.id}
              className="flex animate-rise flex-col gap-2 rounded-[14px] border border-line bg-white px-4 py-3 sm:p-[18px]"
              style={{ animationDelay: `${240 + i * 80}ms` }}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{c.name}</span>
                <span className="flex items-baseline gap-2">
                  <span
                    className="text-[13px] font-semibold sm:hidden"
                    style={{ color }}
                  >
                    {status.label}
                  </span>
                  <span className="font-display text-lg font-bold sm:text-[1.625rem]">
                    <span className="sr-only">Score: </span>
                    {c.score}
                  </span>
                </span>
              </div>
              <div
                className="hidden h-1.5 rounded-full bg-line sm:block"
                aria-hidden="true"
              >
                <div
                  className="h-1.5 animate-grow rounded-full"
                  style={{ width: `${c.score}%`, background: color }}
                />
              </div>
              <span
                className="hidden text-[13px] font-semibold sm:block"
                style={{ color }}
              >
                {status.label}
              </span>
              <span className="text-xs text-muted">
                {SOURCE_LABELS[c.source]}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
