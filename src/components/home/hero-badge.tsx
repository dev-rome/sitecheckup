/** The pill above the headline, with a status dot that pulses twice on load. */
export function HeroBadge({ children }: { children: string }) {
  return (
    <p className="inline-flex animate-rise items-center gap-2 self-center rounded-full border border-trust-on-ink/35 px-3.5 py-1.5 text-sm font-medium text-trust-line sm:self-start">
      <span
        aria-hidden="true"
        className="dot-pulse size-2 rounded-full bg-good-on-ink"
      />
      {children}
    </p>
  );
}
