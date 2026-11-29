import { useId, type CSSProperties } from "react";
import { ReceiptLine } from "@/components/home/honest-numbers/receipt-line";
import type {
  EstimateInput,
  EstimateInputId,
} from "@/data/home/honest-numbers";

interface EstimateInputRowProps {
  input: EstimateInput;
  value: number;
  changes: number;
  delay: number;
  onChange: (id: EstimateInputId, value: number) => void;
}

/** A receipt line whose number is set with a slider underneath it. */
export function EstimateInputRow({
  input,
  value,
  changes,
  delay,
  onChange,
}: EstimateInputRowProps) {
  const id = useId();
  const text = input.format(value);
  const fill = ((value - input.min) / (input.max - input.min)) * 100;

  return (
    <ReceiptLine
      op={input.op}
      label={<label htmlFor={id}>{input.label}</label>}
      source={input.source}
      value={text}
      delay={delay}
      changes={changes}
    >
      <input
        id={id}
        type="range"
        min={input.min}
        max={input.max}
        step={input.step}
        value={value}
        aria-valuetext={text}
        onChange={(e) => onChange(input.id, Number(e.target.value))}
        className="relative range-slider ml-10"
        style={{ "--fill": `${fill}%` } as CSSProperties}
      />
    </ReceiptLine>
  );
}
