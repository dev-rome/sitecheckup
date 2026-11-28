import Link from "next/link";
import { NAV_LINKS } from "@/lib/constants/navigation";

const linkClass =
  "flex min-h-11 items-center text-ink-soft transition-colors duration-200 hover:text-ink";

/** Full nav from `md`; on phones, a single "Sample report" link so the header stays on one row. */
export function MainNav() {
  return (
    <>
      <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
        {NAV_LINKS.map((link) => (
          <Link key={link.href} href={link.href} className={linkClass}>
            {link.label}
          </Link>
        ))}
      </nav>
      <Link
        href="/report"
        className="flex min-h-11 items-center font-semibold text-trust transition-colors duration-200 hover:text-trust-dark md:hidden"
      >
        Sample report
      </Link>
    </>
  );
}
