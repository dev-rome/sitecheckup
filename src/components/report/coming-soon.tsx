import type { ReactNode } from "react";

/** Placeholder for report tabs built in a later milestone. */
export function ComingSoon({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-white p-6">
      <p className="font-semibold">Coming soon</p>
      <p className="mt-1 leading-normal text-muted">{children}</p>
    </div>
  );
}
