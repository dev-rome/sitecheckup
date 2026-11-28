import type { FindingStatus } from "@/lib/report";

/** Shape differs per status (cross, triangle, tick), so it never relies on colour alone. */
export function StatusIcon({
  status,
  size = 16,
  label,
}: {
  status: FindingStatus;
  size?: number;
  /** Give a label when the icon is the only thing saying the status. */
  label?: string;
}) {
  const a11y = label
    ? { role: "img" as const, "aria-label": label }
    : { "aria-hidden": true as const };

  if (status === "serious") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" {...a11y}>
        <circle cx="12" cy="12" r="11" fill="#B42318" />
        <path
          d="M8 8l8 8M16 8l-8 8"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (status === "warning") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" {...a11y}>
        <path d="M12 2l11 20H1z" fill="#B45309" />
        <path
          d="M12 9v5"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="12" cy="18" r="1.4" fill="#FFFFFF" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" {...a11y}>
      <circle cx="12" cy="12" r="11" fill="#15803D" />
      <path
        d="M7 12.5l3.2 3.2L17 9"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
