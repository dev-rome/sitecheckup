"use client";

import { useEffect, useState, type ReactNode } from "react";
import { ViewFrame } from "@/components/home/simulator/view-frame";
import { ViewOptions } from "@/components/home/simulator/view-options";
import type { VisionView } from "@/data/home/simulator";
import { useInView } from "@/lib/hooks/use-in-view";

const AUTO_STEP_MS = 1300;

interface ViewSwitcherProps {
  views: VisionView[];
  /** The page to show through each view (server-rendered, stacked once per view). */
  site: ReactNode;
}

/**
 * Owns which view is showing. Once in view it cycles through each view a single
 * time, then waits; any click stops the cycle. No auto-cycle for reduced motion.
 */
export function ViewSwitcher({ views, site }: ViewSwitcherProps) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const [activeId, setActiveId] = useState(views[0].id);
  const [autoplay, setAutoplay] = useState(true);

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
      <ViewFrame views={views} activeId={activeId} site={site} />
      <ViewOptions views={views} activeId={activeId} onChoose={choose} />
    </div>
  );
}
