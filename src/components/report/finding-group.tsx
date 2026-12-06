import { FindingCard } from "@/components/report/finding-card";
import type { FindingGroup as FindingGroupData } from "@/lib/findings";

/** All findings for one category, under a "Speed · 45" heading. */
export function FindingGroup({ category, findings }: FindingGroupData) {
  const headingId = `cat-${category.id}`;

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2.5">
      <h3
        id={headingId}
        className="text-base font-semibold tracking-wider text-muted uppercase print:break-after-avoid"
      >
        {category.name} · {category.score ?? "not scored"}
      </h3>
      <ul className="grid items-start gap-2.5 lg:grid-cols-2">
        {findings.map((finding) => (
          <li key={finding.id} className="animate-rise">
            <FindingCard finding={finding} />
          </li>
        ))}
      </ul>
    </section>
  );
}
