"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ViewFrame } from "@/components/simulator/view-frame";
import { ViewOptions } from "@/components/simulator/view-options";
import type { VisionView } from "@/data/vision-views";
import { useInView } from "@/lib/hooks/use-in-view";

const AUTO_STEP_MS = 1300;

interface ViewSwitcherProps {
  views: VisionView[];
  /** The page to show through each view (server-rendered, stacked once per view). */
  site: ReactNode;
  /** Shown in the frame's address bar. */
  address: string;
  /** Cycle through the views once on first sight. Off where the visitor chooses. */
  autoplay?: boolean;
  /** What the picture is, for screen readers (see `ViewFrame`). */
  label?: string;
  /** A tall phone screenshot: a narrower frame, wider options. */
  phone?: boolean;
}

/**
 * Owns which view is showing. With `autoplay`, once in view it cycles through
 * each view a single time, then waits; any click stops the cycle. No
 * auto-cycle for reduced motion.
 */
export function ViewSwitcher({
  views,
  site,
  address,
  autoplay: autoplayOnSight = true,
  label,
  phone = false,
}: ViewSwitcherProps) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const [activeId, setActiveId] = useState(views[0].id);
  const [autoplay, setAutoplay] = useState(autoplayOnSight);

  useEffect(() => {
    if (!seen || !autoplay) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const order = [...views.slice(1), views[0]].map((v) => v.id);
    let step = 0;
    const timer = window.setInterval(() => {
      setActiveId(order[step]);
      step += 1;
      if (step >= order.length) {
        window.clearInterval(timer);
        setAutoplay(false);
      }
    }, AUTO_STEP_MS);
    return () => window.clearInterval(timer);
  }, [seen, autoplay, views]);

  function choose(id: string) {
    setAutoplay(false);
    setActiveId(id);
  }

  return (
    <div
      ref={ref}
      className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12"
    >
      <ViewFrame
        views={views}
        activeId={activeId}
        site={site}
        address={address}
        label={label}
        className={
          phone
            ? "w-full max-w-sm justify-self-center lg:col-span-5"
            : "lg:col-span-7"
        }
      />
      <ViewOptions
        views={views}
        activeId={activeId}
        onChoose={choose}
        className={`${phone ? "lg:col-span-7" : "lg:col-span-5"} print:hidden`}
      />
    </div>
  );
}
