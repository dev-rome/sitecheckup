"use client";

import { useState } from "react";
import { StatusIcon } from "@/components/status-icon";
import {
  countFindings,
  groupFindings,
  type FindingFilter,
} from "@/lib/findings";
import { SOURCE_LABELS, type Category, type Finding } from "@/lib/report";

const STATUS_TEXT = { serious: "Serious", warning: "Worth fixing" } as const;

export function FindingsPanel({
  findings,
  categories,
}: {
  findings: Finding[];
  categories: Category[];
}) {
  const [filter, setFilter] = useState<FindingFilter>("all");
  const counts = countFindings(findings);
  const groups = groupFindings(findings, categories, filter);

  const filters: { id: FindingFilter; label: string; count: number }[] = [
    { id: "all", label: "All", count: counts.all },
    { id: "problems", label: "Problems", count: counts.problems },
    { id: "passed", label: "Passed", count: counts.passed },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div
        role="group"
        aria-label="Filter findings"
        className="flex flex-wrap gap-2"
      >
        {filters.map((f) => {
          const on = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={on}
              onClick={() => setFilter(f.id)}
              className={`min-h-11 cursor-pointer rounded-full px-4 text-sm whitespace-nowrap transition-colors ${
                on
                  ? "bg-ink font-semibold text-white"
                  : "border-[1.5px] border-line-strong bg-white text-ink hover:border-field"
              }`}
            >
              {f.label} {f.count}
            </button>
          );
        })}
      </div>

      {groups.map(({ category, findings: items }) => (
        <section
          key={category.id}
          aria-labelledby={`cat-${category.id}`}
          className="flex flex-col gap-2.5"
        >
          <h3
            id={`cat-${category.id}`}
            className="text-[15px] font-semibold tracking-[0.05em] text-muted uppercase"
          >
            {category.name} · {category.score}
          </h3>
          <ul className="grid gap-2.5 lg:grid-cols-2">
            {items.map((finding) => (
              <li key={finding.id} className="animate-rise">
                <FindingCard finding={finding} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function FindingCard({ finding }: { finding: Finding }) {
  if (finding.status === "passed") {
    return (
      <article className="flex h-full items-center gap-2.5 rounded-[14px] border border-line bg-white px-4 py-3.5">
        <StatusIcon status="passed" size={18} label="Passed:" />
        <h4 className="text-[15px] font-normal">{finding.title}</h4>
      </article>
    );
  }

  const color = finding.status === "serious" ? "text-bad" : "text-warn";
  return (
    <article className="flex h-full flex-col gap-2 rounded-[14px] border border-line bg-white p-4">
      <p className={`flex items-center gap-1.5 text-[13px] font-bold ${color}`}>
        <StatusIcon status={finding.status} />
        {STATUS_TEXT[finding.status]}
      </p>
      <h4 className="text-[17px] font-semibold">{finding.title}</h4>
      {finding.meaning && (
        <p className="text-[15px] leading-normal text-ink-soft">
          {finding.meaning}
        </p>
      )}
      {finding.fix && (
        <p className="text-[15px] leading-normal">
          <strong>Fix:</strong> {finding.fix}
        </p>
      )}
      <details className="text-sm text-muted">
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-trust">
          Show details
        </summary>
        <p className="leading-normal">
          {finding.details && <>{finding.details} </>}
          Source: {SOURCE_LABELS[finding.source].toLowerCase()}.
        </p>
      </details>
    </article>
  );
}
