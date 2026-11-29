import type { ReactNode } from "react";
import { delayStyle } from "@/lib/motion";

/** When each part of a step starts, in seconds after the section comes into view. */
export interface StepTiming {
  node: number;
  illustration: number;
  text: number;
  /** When the rail to the next step starts drawing (omit on the last step). */
  connector?: number;
}

interface TimelineStepProps {
  number: number;
  title: string;
  body: string;
  timing: StepTiming;
  children: ReactNode;
}

/**
 * One step on the rail: numbered node, the connector to the next step
 * (horizontal from `md`, vertical on phones), an illustration and its text.
 */
export function TimelineStep({
  number,
  title,
  body,
  timing,
  children,
}: TimelineStepProps) {
  return (
    <li className="relative flex min-w-0 flex-col gap-5 pl-14 md:pl-0">
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 flex size-10 animate-node-on items-center justify-center rounded-full border-3 border-trust bg-trust font-display text-lg font-bold text-white md:static md:size-12"
        style={delayStyle(timing.node)}
      >
        {number}
      </span>

      {timing.connector !== undefined && (
        <>
          <span
            aria-hidden="true"
            className="absolute top-5.5 left-12 hidden h-0.75 rounded-full bg-line md:-right-10 md:block"
          >
            <span
              className="absolute inset-0 animate-draw-x rounded-full bg-trust"
              style={delayStyle(timing.connector)}
            />
          </span>
          <span
            aria-hidden="true"
            className="absolute top-10 -bottom-10 left-4.5 w-0.75 rounded-full bg-line md:hidden"
          >
            <span
              className="absolute inset-0 animate-draw-y rounded-full bg-trust"
              style={delayStyle(timing.connector)}
            />
          </span>
        </>
      )}

      <div
        aria-hidden="true"
        className="flex h-48 animate-rise items-center justify-center rounded-2xl bg-ground px-3 xl:px-6"
        style={delayStyle(timing.illustration)}
      >
        {children}
      </div>

      <div
        className="flex animate-rise flex-col gap-2"
        style={delayStyle(timing.text)}
      >
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="leading-relaxed text-muted sm:text-lg">{body}</p>
      </div>
    </li>
  );
}
