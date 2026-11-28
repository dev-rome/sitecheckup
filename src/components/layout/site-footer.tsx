import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { PAGE_CONTAINER } from "@/lib/constants/layout";
import { FOOTER_LINKS } from "@/lib/constants/navigation";
import { site } from "@/lib/constants/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div
        className={`${PAGE_CONTAINER} flex flex-col gap-8 pt-10 pb-8 md:flex-row md:items-start md:justify-between lg:pt-14`}
      >
        <div className="flex max-w-sm flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="font-display text-lg font-bold">{site.name}</span>
          </div>
          <p className="text-sm leading-relaxed text-muted sm:text-base">
            A free website check for local businesses. A quick check, not a
            legal accessibility audit.
          </p>
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-6 md:flex md:gap-x-8">
            {FOOTER_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="flex min-h-11 items-center text-ink-soft transition-colors duration-200 hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <p
        className={`${PAGE_CONTAINER} border-t border-line-soft py-5 text-center text-sm text-muted`}
      >
        © 2026 {site.name}
      </p>
    </footer>
  );
}
