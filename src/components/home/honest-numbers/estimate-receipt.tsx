"use client";

import { EstimateInputRow } from "@/components/home/honest-numbers/estimate-input-row";
import { EstimateTotal } from "@/components/home/honest-numbers/estimate-total";
import { LossBar } from "@/components/home/honest-numbers/loss-bar";
import { ReceiptHeader } from "@/components/home/honest-numbers/receipt-header";
import { ReceiptLine } from "@/components/home/honest-numbers/receipt-line";
import { useEstimate } from "@/components/home/honest-numbers/use-estimate";
import { estimateInputs, honestNumbers } from "@/data/home/honest-numbers";
import { formatMoney, formatPercent } from "@/lib/format";
import { estimatedMonthlyLoss, possibleMonthlyWork } from "@/lib/revenue";
import { delayStyle } from "@/lib/motion";

const FIRST_LINE_S = 0.7;
const LINE_GAP_S = 0.3;

/** Joe's estimate as a receipt: three defaults on sliders, the lost share fixed. */
export function EstimateReceipt() {
  const { values, changes, totalChanges, isJoe, work, update, reset } =
    useEstimate();
  const { lostShare, lostSource } = honestNumbers;

  return (
    <div
      className="relative animate-rise lg:col-span-6 lg:col-start-7"
      style={delayStyle(0.2)}
    >
      <div className="overflow-hidden rounded-3xl bg-white shadow-2xl shadow-ink/10">
        <div className="flex flex-col px-5 pt-7 pb-2 sm:px-8">
          <ReceiptHeader isJoe={isJoe} onReset={reset} />
          {estimateInputs.map((input, i) => (
            <EstimateInputRow
              key={input.id}
              input={input}
              value={values[input.id]}
              changes={changes[input.id]}
              delay={FIRST_LINE_S + i * LINE_GAP_S}
              onChange={update}
            />
          ))}
          <ReceiptLine
            op="="
            label="Work the site could bring in"
            value={formatMoney(possibleMonthlyWork(work))}
            delay={1.6}
            changes={totalChanges}
            className="bg-ground"
          >
            <LossBar lostShare={lostShare} />
          </ReceiptLine>
          <ReceiptLine
            op="×"
            label="Lost to the problems we found"
            source={lostSource}
            value={formatPercent(lostShare)}
            valueClassName="text-bad"
            delay={2.1}
            className="border-b-0"
          />
        </div>
        <EstimateTotal
          who={isJoe ? "Joe" : "you"}
          amount={estimatedMonthlyLoss(work)}
          changes={totalChanges}
        />
      </div>
      <span
        aria-hidden="true"
        className="absolute -top-4 right-6 -rotate-3 animate-stamp rounded-lg border-2 border-trust bg-white px-3 py-1.5 font-display text-xs font-bold tracking-wider text-trust uppercase"
        style={delayStyle(3.3)}
      >
        Working shown
      </span>
    </div>
  );
}
