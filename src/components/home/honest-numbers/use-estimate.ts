"use client";

import { useState } from "react";
import {
  estimateDefaults,
  estimateInputs,
  honestNumbers,
  type EstimateInputId,
} from "@/data/home/honest-numbers";

const NO_CHANGES: Record<EstimateInputId, number> = {
  visitors: 0,
  rate: 0,
  job: 0,
};

/**
 * The receipt's numbers and how often each changed (the count replays its
 * flash and roll). `work` is ready for the revenue helpers.
 */
export function useEstimate() {
  const [values, setValues] = useState(estimateDefaults);
  const [changes, setChanges] = useState(NO_CHANGES);

  function update(id: EstimateInputId, value: number) {
    setValues((v) => ({ ...v, [id]: value }));
    setChanges((c) => ({ ...c, [id]: c[id] + 1 }));
  }

  function reset() {
    setValues(estimateDefaults);
    setChanges((c) => ({
      visitors: c.visitors + 1,
      rate: c.rate + 1,
      job: c.job + 1,
    }));
  }

  return {
    values,
    changes,
    totalChanges: changes.visitors + changes.rate + changes.job,
    isJoe: estimateInputs.every((i) => values[i.id] === estimateDefaults[i.id]),
    work: {
      visitorsPerMonth: values.visitors,
      conversionRate: values.rate / 100,
      averageJobValue: values.job,
      lostShare: honestNumbers.lostShare,
    },
    update,
    reset,
  };
}
