"use client";

import { useState } from "react";
import { FindingFilters } from "@/components/report/finding-filters";
import { FindingGroup } from "@/components/report/finding-group";
import { NotCheckedGroup } from "@/components/report/not-checked-group";
import { usePrintReset } from "@/lib/hooks/use-print-reset";
import {
  countFindings,
  groupFindings,
  showNotChecked,
  type FindingFilter,
} from "@/lib/findings";
import type { Category, Finding, NotChecked } from "@/lib/report";

interface FindingsPanelProps {
  findings: Finding[];
  categories: Category[];
  notChecked: NotChecked[];
}

/** Owns the filter state; grouping and counting live in tested helpers in lib/findings. */
export function FindingsPanel({
  findings,
  categories,
  notChecked,
}: FindingsPanelProps) {
  const [filter, setFilter] = useState<FindingFilter>("all");
  usePrintReset(() => setFilter("all"));
  const groups = groupFindings(findings, categories, filter);

  return (
    <div className="flex flex-col gap-5">
      <FindingFilters
        active={filter}
        counts={countFindings(findings)}
        onChange={setFilter}
      />
      {groups.map((group) => (
        <FindingGroup key={group.category.id} {...group} />
      ))}
      {showNotChecked(notChecked, filter) && (
        <NotCheckedGroup items={notChecked} />
      )}
    </div>
  );
}
