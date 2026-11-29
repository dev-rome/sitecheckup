/**
 * A small, made-up Joe's Plumbing home page with the problems the report looks
 * for: red and green buttons side by side, opening hours shown only by coloured
 * dots, and pale grey text. Decorative: the view list says what each view shows.
 */
export function JoesSiteMock() {
  return (
    <div className="bg-white font-serif text-slate-800">
      <div className="flex items-center justify-between bg-green-800 px-5 py-4 text-white sm:px-6">
        <span className="text-lg font-bold sm:text-xl">Joe’s Plumbing</span>
        <span className="text-sm text-green-300">● Open now</span>
      </div>
      <div className="flex h-28 items-end bg-slate-500 px-5 pb-4 text-xl font-bold text-white sm:h-32 sm:px-6 sm:text-2xl">
        Same-day repairs
      </div>
      <div className="flex flex-col gap-3 px-5 py-5 sm:px-6">
        <span className="text-lg font-bold sm:text-xl">
          Family owned since 1998
        </span>
        <span className="text-sm text-neutral-400">
          We fix leaks, clogs and water heaters across the county. Free
          estimates on every job.
        </span>
        <div className="flex flex-wrap gap-2.5 text-sm font-bold text-white">
          <span className="bg-red-700 px-4 py-2.5">24/7 Emergency</span>
          <span className="bg-green-700 px-4 py-2.5">Regular service</span>
        </div>
        <span className="text-xs text-slate-600 sm:text-sm">
          <span className="text-green-600">●</span> Weekdays 7–7 &nbsp;{" "}
          <span className="text-red-600">●</span> Sundays
        </span>
      </div>
    </div>
  );
}
