"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts as "in view" once the element's top passes 85% of the way down the
 * window. Uses a bottom margin rather than a share of the element: a share
 * (say 30%) can never be reached when the element is taller than the screen
 * allows, e.g. a phone held sideways, so its animations would never start.
 */
const ROOT_MARGIN = "0px 0px -15% 0px";

/**
 * Becomes `true` the first time the element scrolls into view, and stays true.
 * Attach the returned ref to the element to watch.
 */
export function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: ROOT_MARGIN },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, seen };
}
