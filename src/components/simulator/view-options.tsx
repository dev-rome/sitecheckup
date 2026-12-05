import type { VisionView } from "@/data/vision-views";
import { delayStyle } from "@/lib/motion";

interface ViewOptionsProps {
  views: VisionView[];
  activeId: string;
  onChoose: (id: string) => void;
  /** Grid placement. */
  className: string;
}

/** Toggle buttons (aria-pressed), one per view, each with what that visitor notices. */
export function ViewOptions({
  views,
  activeId,
  onChoose,
  className,
}: ViewOptionsProps) {
  return (
    <div
      role="group"
      aria-label="Choose a view"
      className={`flex flex-col gap-2.5 ${className}`}
    >
      {views.map((view, i) => {
        const on = view.id === activeId;
        return (
          <button
            key={view.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChoose(view.id)}
            className={`flex min-h-16 animate-rise cursor-pointer flex-col items-start gap-1 rounded-2xl border-2 px-4.5 py-3.5 text-left transition-colors duration-200 ${on ? "border-trust bg-trust-light" : "border-line bg-white hover:border-line-strong"}`}
            style={delayStyle(0.3 + i * 0.07)}
          >
            <span className="text-lg font-semibold">{view.label}</span>
            <span className="text-sm leading-normal text-muted">
              {view.note}
            </span>
          </button>
        );
      })}
    </div>
  );
}
