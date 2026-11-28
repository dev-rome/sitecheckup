import { site } from "@/lib/constants/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line px-4 py-6 text-center text-sm text-muted">
      © 2026 {site.name} · A quick check, not a legal accessibility audit.
    </footer>
  );
}
