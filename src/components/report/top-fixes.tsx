import type { Fix } from "@/lib/report";

export function TopFixes({ fixes }: { fixes: Fix[] }) {
  return (
    <section
      aria-labelledby="fixes"
      className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-7"
    >
      <h2
        id="fixes"
        className="font-display text-lg font-bold sm:text-[1.375rem]"
      >
        Fix these {fixes.length} things first
      </h2>
      <ol className="flex flex-col gap-3.5">
        {fixes.map((fix, i) => (
          <li
            key={fix.title}
            className="flex animate-reveal gap-3 border-line-soft pb-3.5 not-last:border-b last:pb-0 sm:gap-4"
          >
            <span
              aria-hidden="true"
              className="flex size-7 flex-none items-center justify-center rounded-full bg-ink text-sm font-bold text-white sm:size-8 sm:text-base"
            >
              {i + 1}
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-base font-semibold sm:text-[17px]">
                {fix.title}
              </h3>
              <p className="text-sm leading-normal text-muted sm:text-base">
                {fix.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
