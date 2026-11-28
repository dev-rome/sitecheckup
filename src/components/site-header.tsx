import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";

function Logo() {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="size-7 sm:size-8"
    >
      <rect width="32" height="32" rx="8" fill="#1D4ED8" />
      <path
        d="M9 21V13l7-5 7 5v8"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M13 21v-5h6v5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
    </svg>
  );
}

/** Top bar shared by every page. `children` fills the right-hand side (nav or actions). */
export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:gap-x-6 sm:px-6 sm:py-4">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 text-ink no-underline"
        >
          <Logo />
          <span className="font-display text-lg font-bold sm:text-xl">
            {site.name}
          </span>
        </Link>
        {children}
      </div>
    </header>
  );
}
