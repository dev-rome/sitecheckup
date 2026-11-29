import { delayStyle } from "@/lib/motion";

/**
 * Step 1 illustration: the address "types" itself into a search bar. `.test`
 * is reserved for examples (nobody can own it) and is short enough to fit.
 */
export function StepPaste({ start }: { start: number }) {
  return (
    <div className="flex w-full items-center gap-1.5 rounded-full border border-line bg-white py-1.5 pr-1.5 pl-3 shadow-lg shadow-ink/5 xl:gap-2 xl:pl-4">
      <span className="relative flex-1 overflow-hidden text-sm whitespace-nowrap md:text-xs xl:text-base">
        joesplumbing.test
        <span
          className="absolute inset-0 animate-type bg-white"
          style={delayStyle(start + 0.2)}
        />
      </span>
      <span
        className="h-4.5 w-0.5 flex-none animate-caret bg-trust"
        style={delayStyle(start + 1.2)}
      />
      {/* A round arrow where space is tight; the full "Check →" from `xl`. */}
      <span className="flex size-8 flex-none items-center justify-center rounded-full bg-trust text-sm font-semibold text-white xl:size-auto xl:px-3.5 xl:py-2">
        <span className="xl:hidden">→</span>
        <span className="hidden xl:inline">Check →</span>
      </span>
    </div>
  );
}
