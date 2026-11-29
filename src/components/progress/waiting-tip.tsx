/** A short, useful fact to read while the audit runs. */
export function WaitingTip({ children }: { children: string }) {
  return (
    <aside
      aria-label="Tip"
      className="flex animate-rise flex-col gap-1.5 rounded-xl border border-trust-line bg-trust-light p-4"
      style={{ animationDelay: "0.48s" }}
    >
      <p className="text-sm font-semibold text-trust-dark">Did you know?</p>
      <p className="text-base leading-normal">{children}</p>
    </aside>
  );
}
