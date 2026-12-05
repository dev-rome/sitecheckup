import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PAGE_CONTAINER } from "@/lib/constants/layout";

interface MessagePageProps {
  eyebrow: string;
  title: string;
  children: ReactNode;
  /** Buttons or links under the message. */
  actions: ReactNode;
}

/** A short full page for "not found" and "something went wrong". */
export function MessagePage({
  eyebrow,
  title,
  children,
  actions,
}: MessagePageProps) {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        tabIndex={-1}
        className={`${PAGE_CONTAINER} flex flex-1 flex-col justify-center py-16 outline-none sm:py-24`}
      >
        <div className="flex max-w-xl flex-col gap-4">
          <p className="text-sm font-semibold text-trust">{eyebrow}</p>
          <h1 className="font-display text-3xl leading-tight font-bold sm:text-4xl">
            {title}
          </h1>
          <p className="text-lg leading-relaxed text-muted">{children}</p>
          <div className="mt-4 flex flex-wrap gap-3">{actions}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
