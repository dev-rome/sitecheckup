import { site } from "@/lib/constants/site";

export interface NavLink {
  href: string;
  label: string;
}

/**
 * Header navigation. Hash links start with "/" so they work from every page.
 * A link is added only once its section exists on the home page.
 */
export const NAV_LINKS: NavLink[] = [
  { href: "/#how", label: "How it works" },
  { href: "/#checks", label: "What we check" },
  { href: "/report", label: "Sample report" },
  { href: "/#about", label: "About" },
];

export const FOOTER_LINKS: NavLink[] = [
  ...NAV_LINKS,
  { href: site.bookingUrl, label: "Book a free call" },
];
