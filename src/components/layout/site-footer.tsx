import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { PAGE_CONTAINER } from "@/lib/constants/layout";
import { FOOTER_LINKS } from "@/lib/constants/navigation";
import { site } from "@/lib/constants/site";

/** Set when the site is built, so it rolls over with the first deploy each year. */
const COPYRIGHT_YEAR = new Date().getFullYear();

/** Navy, so the home page's final call runs straight into it. */
export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink text-white print:hidden">
      <div
        className={`${PAGE_CONTAINER} flex flex-col gap-8 border-t border-white/10 pt-10 pb-8 md:flex-row md:items-start md:justify-between lg:pt-14`}
      >
        <div className="flex max-w-sm flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <Logo />
            <span className="font-display text-lg font-bold">{site.name}</span>
          </div>
          <p className="text-sm leading-relaxed text-line-strong sm:text-base">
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
                  className="flex min-h-11 items-center text-line-strong transition-colors duration-200 hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <p
          className={`${PAGE_CONTAINER} flex flex-wrap justify-between gap-2 py-5 text-sm text-line-strong`}
        >
          <span>
            © {COPYRIGHT_YEAR} {site.name}
          </span>
          <span>Built by {site.ownerName}</span>
        </p>
      </div>
    </footer>
  );
}
