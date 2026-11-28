"use client";

import { useState } from "react";
import { FindingFilters } from "@/components/report/finding-filters";
import { FindingGroup } from "@/components/report/finding-group";
import {
  countFindings,
  groupFindings,
  type FindingFilter,
} from "@/lib/findings";
import type { Category, Finding } from "@/lib/report";

interface FindingsPanelProps {
  findings: Finding[];
  categories: Category[];
}

/** Owns the filter state; grouping and counting live in tested helpers in lib/findings. */
export function FindingsPanel({ findings, categories }: FindingsPanelProps) {
  const [filter, setFilter] = useState<FindingFilter>("all");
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
    </div>
  );
}
