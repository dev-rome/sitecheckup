import type { ReactNode } from "react";
import type { CategoryId } from "@/lib/report";

/** Stroke paths for each category's icon, drawn on a 24×24 grid. */
const PATHS: Record<CategoryId, ReactNode> = {
  speed: (
    <>
      <path d="M12 14l4-4" />
      <path d="M3.3 17a9 9 0 1 1 17.4 0" />
    </>
  ),
  booking: (
    <>
      <rect x="4" y="5" width="16" height="15" rx="2" />
      <path d="M8 3v4M16 3v4M4 10h16" />
    </>
  ),
  accessibility: (
    <>
      <circle cx="12" cy="5" r="2" />
      <path d="M5 9h14M12 9v12M8 21l4-6 4 6" />
    </>
  ),
  findability: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </>
  ),
  trust: <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
};

/** A category's icon in a soft blue tile. Decorative: the category name sits beside it. */
export function CategoryIcon({ id }: { id: CategoryId }) {
  return (
    <span
      aria-hidden="true"
      className="flex size-11 flex-none items-center justify-center rounded-xl bg-trust-light"
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-trust"
      >
        {PATHS[id]}
      </svg>
    </span>
  );
}
