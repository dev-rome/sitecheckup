import { CategoryIcon } from "@/components/home/what-we-check/category-icon";
import type { CheckCategory } from "@/data/home/check-categories";
import { formatPercent } from "@/lib/format";

const CHIP_STAGGER_S = 0.06;
const TICK_LAG_S = 0.05;

interface InspectionRowProps {
  category: CheckCategory;
  /** When the scan band reaches this row, in seconds after the section is in view. */
  start: number;
}

/**
 * One category on the inspection card: icon, name and share of the grade, then
 * its checks as chips that pop in (with a tick) as the scan band passes.
 */
export function InspectionRow({ category, start }: InspectionRowProps) {
  const { id, name, weight, checks } = category;

  return (
    <li className="flex flex-col gap-4 px-5 py-6 not-last:border-b not-last:border-line-soft sm:px-8 md:flex-row md:items-center md:gap-6 lg:px-9">
      <div className="flex items-center gap-3.5 md:w-56 md:flex-none">
        <CategoryIcon id={id} />
        <h3 className="flex-1 text-lg font-semibold">{name}</h3>
        <span className="rounded-full bg-trust-light px-2.5 py-1 text-sm font-bold text-trust-dark md:hidden">
          {formatPercent(weight)}
          <span className="sr-only"> of the grade</span>
        </span>
      </div>
      <span className="hidden w-16 flex-none rounded-full bg-trust-light px-2.5 py-1 text-center text-sm font-bold text-trust-dark md:block">
        {formatPercent(weight)}
        <span className="sr-only"> of the grade</span>
      </span>
      <ul className="flex flex-1 flex-wrap gap-2">
        {checks.map((check, i) => (
          <li
            key={check}
            className="flex animate-chip items-center gap-1.5 rounded-full bg-ground px-3 py-1.5 text-sm"
            style={{ animationDelay: `${start + i * CHIP_STAGGER_S}s` }}
          >
            <span
              aria-hidden="true"
              className="inline-block animate-pop font-bold text-good"
              style={{
                animationDelay: `${start + i * CHIP_STAGGER_S + TICK_LAG_S}s`,
              }}
            >
              ✓
            </span>
            {check}
          </li>
        ))}
      </ul>
    </li>
  );
}
