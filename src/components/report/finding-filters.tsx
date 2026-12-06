import type { FindingFilter } from "@/lib/findings";

const FILTERS: { id: FindingFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "problems", label: "Problems" },
  { id: "passed", label: "Passed" },
];

interface FindingFiltersProps {
  active: FindingFilter;
  counts: Record<FindingFilter, number>;
  onChange: (filter: FindingFilter) => void;
}

/** Toggle buttons (aria-pressed) that filter the findings list. */
export function FindingFilters({
  active,
  counts,
  onChange,
}: FindingFiltersProps) {
  return (
    <div
      role="group"
      aria-label="Filter findings"
      className="flex flex-wrap gap-2 print:hidden"
    >
      {FILTERS.map(({ id, label }) => {
        const isActive = id === active;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(id)}
            className={`min-h-11 cursor-pointer rounded-full px-4 text-sm whitespace-nowrap transition-colors ${
              isActive
                ? "bg-ink font-semibold text-white"
                : "border-2 border-line-strong bg-white text-ink hover:border-field"
            }`}
          >
            {label} {counts[id]}
          </button>
        );
      })}
    </div>
  );
}
