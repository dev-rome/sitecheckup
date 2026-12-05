import { WarningIcon } from "@/components/ui/icons";

/**
 * Says up front when Google's test didn't run, so a partial report is never
 * mistaken for a full one.
 */
export function GoogleSkippedNotice({ reason }: { reason: string }) {
  return (
    <aside
      aria-label="About this report"
      className="flex items-start gap-3 rounded-2xl border border-warn-line bg-warn-bg p-5 sm:p-6"
    >
      <WarningIcon size={22} className="mt-0.5 flex-none text-warn" />
      <p className="leading-relaxed text-ink-soft">
        <strong className="font-semibold text-ink">
          Google’s test didn’t run.
        </strong>{" "}
        {reason} Speed isn’t scored, and Accessibility and Findability use our
        own checks only.
      </p>
    </aside>
  );
}
