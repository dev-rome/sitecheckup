import Link from "next/link";

const LINKS = [
  { href: "/#how", label: "How it works" },
  { href: "/report", label: "Sample report" },
  { href: "/#about", label: "About" },
] as const;

export function MainNav() {
  return (
    <nav
      aria-label="Main"
      className="flex flex-wrap items-center gap-x-6 text-base"
    >
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="flex min-h-11 items-center text-ink-soft hover:text-ink"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}
