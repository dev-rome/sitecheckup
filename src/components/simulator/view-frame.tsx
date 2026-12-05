import type { ReactNode } from "react";
import type { VisionView } from "@/data/vision-views";
import { delayStyle } from "@/lib/motion";

interface ViewFrameProps {
  views: VisionView[];
  activeId: string;
  site: ReactNode;
  /** Shown in the frame's address bar. */
  address: string;
  /** What the picture is, for screen readers. Without it the picture is decorative. */
  label?: string;
  /** Grid placement and width. */
  className: string;
}

/** A browser window with the page stacked once per view; the active one fades in. */
export function ViewFrame({
  views,
  activeId,
  site,
  address,
  label,
  className,
}: ViewFrameProps) {
  const active = views.find((v) => v.id === activeId) ?? views[0];

  return (
    <div
      className={`min-w-0 animate-rise overflow-hidden rounded-2xl border border-line shadow-2xl shadow-ink/10 ${className}`}
      style={delayStyle(0.2)}
    >
      <div className="flex items-center gap-3 bg-line-soft px-3.5 py-2.5">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-md bg-white px-2.5 py-1 text-xs text-muted">
          {address}
        </span>
        <span className="flex-none text-xs font-semibold text-trust">
          {active.label}
        </span>
      </div>
      <div
        {...(label
          ? { role: "img", "aria-label": `${label}, shown as: ${active.label}` }
          : { "aria-hidden": true })}
        className="grid"
      >
        {views.map((view) => (
          <div
            key={view.id}
            aria-hidden="true"
            className={`col-start-1 row-start-1 transition-opacity duration-500 ease-soft ${view.id === activeId ? "opacity-100" : "opacity-0"}`}
            style={{ filter: view.filter }}
          >
            {site}
          </div>
        ))}
      </div>
    </div>
  );
}
