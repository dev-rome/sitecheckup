import { useRef } from "react";
import { delayStyle } from "@/lib/motion";

interface ReceiptHeaderProps {
  isJoe: boolean;
  onReset: () => void;
}

/**
 * Whose numbers these are, and a way back to Joe's once any have changed. The
 * button hides after a reset, so focus moves to the title instead of being lost.
 */
export function ReceiptHeader({ isJoe, onReset }: ReceiptHeaderProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);

  function handleReset() {
    onReset();
    titleRef.current?.focus();
  }

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-1.5">
        <h3
          ref={titleRef}
          tabIndex={-1}
          className="font-display text-lg font-bold"
        >
          {isJoe ? "Joe’s Plumbing" : "Your numbers"} · monthly estimate
        </h3>
        <button
          type="button"
          onClick={handleReset}
          className={`cursor-pointer text-sm font-semibold text-trust underline underline-offset-4 transition-opacity duration-300 starting:opacity-0 ${isJoe ? "hidden" : ""}`}
        >
          Back to Joe’s numbers
        </button>
      </div>
      <span
        aria-hidden="true"
        className="h-0.5 animate-grow bg-ink"
        style={delayStyle(0.5)}
      />
    </>
  );
}
