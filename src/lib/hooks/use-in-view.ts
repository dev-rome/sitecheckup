"use client";

import { useEffect, useRef, useState } from "react";

/** Share of the element that must be on screen before it counts as seen. */
const DEFAULT_THRESHOLD = 0.3;

/**
 * Becomes `true` the first time the element is at least `threshold` visible,
 * and stays true. Attach the returned ref to the element to watch.
 */
export function useInView<T extends Element>(threshold = DEFAULT_THRESHOLD) {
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
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, seen };
}
