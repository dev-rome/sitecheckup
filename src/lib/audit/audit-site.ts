import { allChecks } from "@/lib/audit/checks";
import type { AnyCheck } from "@/lib/audit/checks/check";
import { runChecks, type CheckRun } from "@/lib/audit/checks/run-checks";
import { readPage } from "@/lib/audit/page/audit-page";
import { createLinkChecker } from "@/lib/audit/safe-fetch/link-checker";
import {
  fetchPage,
  type SafeFetchOptions,
} from "@/lib/audit/safe-fetch/safe-fetch";

export interface SiteAudit extends CheckRun {
  /** The page that was checked, after redirects. */
  url: string;
  checkedAt: Date;
}

interface AuditSiteOptions {
  checks?: AnyCheck[];
  checkedAt?: Date;
  /** Test seams, passed to both the page fetch and the link checker. */
  fetch?: SafeFetchOptions;
}

/**
 * Checks one home page end to end: a safe fetch, one parse, then every check,
 * with link checks sharing one safe connection pool that's always closed.
 * Throws `AuditUrlError` or `AuditFetchError` when the page can't be checked.
 */
export async function auditSite(
  input: string,
  options: AuditSiteOptions = {},
): Promise<SiteAudit> {
  const checkedAt = options.checkedAt ?? new Date();
  const page = readPage(await fetchPage(input, options.fetch), checkedAt);
  const links = createLinkChecker(options.fetch);
  try {
    const run = await runChecks(page, options.checks ?? allChecks, {
      checkLink: links.check,
    });
    return { url: page.url.href, checkedAt, ...run };
  } finally {
    await links.close();
  }
}
