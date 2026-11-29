import { delayStyle } from "@/lib/motion";

const POINTS = ["Free", "No sign-up", "Speed measured by Google"];
const FIRST_DELAY_S = 0.95;
const STAGGER_S = 0.07;

/** Short reassurances under the hero form, on the navy background. */
export function TrustPoints() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-line-strong sm:justify-start sm:text-base">
      {POINTS.map((point, i) => (
        <li
          key={point}
          className="flex animate-rise items-center gap-2"
          style={delayStyle(FIRST_DELAY_S + i * STAGGER_S)}
        >
          <span aria-hidden="true" className="text-good-on-ink">
            ✓
          </span>
          {point}
        </li>
      ))}
    </ul>
  );
}
