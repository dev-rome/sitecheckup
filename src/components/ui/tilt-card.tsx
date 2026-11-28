"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

const MAX_TILT_X_DEG = 4;
const MAX_TILT_Y_DEG = 5;

/**
 * Tilts its children in 3D towards the pointer. Only for mouse/trackpad users
 * who haven't asked for reduced motion; everyone else gets a still card.
 * Writes CSS variables directly (no React state) so moving the mouse never re-renders.
 */
export function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function canTilt() {
    return (
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || !canTilt()) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty(
      "--tilt-x",
      `${(-y * 2 * MAX_TILT_X_DEG).toFixed(2)}deg`,
    );
    el.style.setProperty(
      "--tilt-y",
      `${(x * 2 * MAX_TILT_Y_DEG).toFixed(2)}deg`,
    );
  }

  function onPointerLeave() {
    ref.current?.style.setProperty("--tilt-x", "0deg");
    ref.current?.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={`transition-transform duration-300 ease-soft ${className}`}
      style={{
        transform: "rotateX(var(--tilt-x, 0deg)) rotateY(var(--tilt-y, 0deg))",
      }}
    >
      {children}
    </div>
  );
}
