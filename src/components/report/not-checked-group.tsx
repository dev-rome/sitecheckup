import { EmptyCircleIcon } from "@/components/ui/icons";
import { CATEGORY_NAMES } from "@/lib/constants/labels";
import type { NotChecked } from "@/lib/report";

/**
 * Checks with no result, and why. Dashed and muted so they never read as a
 * pass or a problem: they count as neither.
 */
export function NotCheckedGroup({ items }: { items: NotChecked[] }) {
  return (
    <section aria-labelledby="not-checked" className="flex flex-col gap-2.5">
      <div className="flex flex-col gap-1 print:break-after-avoid">
        <h3
          id="not-checked"
          className="text-base font-semibold tracking-wider text-muted uppercase"
        >
          Not checked · {items.length}
        </h3>
        <p className="text-sm text-muted">
          These are never counted as a pass or a fail.
        </p>
      </div>
      <ul className="grid items-start gap-2.5 lg:grid-cols-2">
        {items.map((item) => (
          <li key={item.id} className="animate-rise">
            <article className="flex h-full break-inside-avoid gap-2.5 rounded-2xl border border-dashed border-line-strong px-5 py-4">
              <EmptyCircleIcon size={18} className="mt-1 shrink-0 text-muted" />
              <div className="flex flex-col gap-1">
                <h4 className="text-base font-semibold">{item.name}</h4>
                <p className="text-sm leading-normal text-muted">
                  {CATEGORY_NAMES[item.category]} · {item.reason}
                </p>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
