import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { PAGE_CONTAINER } from "@/lib/constants/layout";
import { site } from "@/lib/constants/site";

/** Top bar shared by every page. `children` fills the right-hand side (nav or actions). */
export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="header-elevate border-b border-line bg-white print:hidden">
      <div
        className={`${PAGE_CONTAINER} flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 sm:gap-x-6 sm:py-4`}
      >
        <Link href="/" className="flex min-h-11 items-center gap-2.5 text-ink">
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
