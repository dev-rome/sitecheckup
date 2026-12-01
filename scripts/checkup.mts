import { auditSite } from "@/lib/audit/audit-site";
import { AuditUrlError } from "@/lib/audit/audit-url";
import { formatAudit } from "@/lib/audit/format-audit";
import { AuditFetchError } from "@/lib/audit/safe-fetch/fetch-errors";

/**
 * Try the audit engine on a real site from the terminal:
 *   npm run checkup -- yoursite.com
 * It uses the same safe fetch and checks as the app. Local use only.
 */
async function main(args: string[]) {
  if (args.length !== 1) {
    console.error("Usage: npm run checkup -- yoursite.com");
    return 1;
  }
  console.log(`Checking ${args[0]}…\n`);
  try {
    console.log(formatAudit(await auditSite(args[0])));
    return 0;
  } catch (error) {
    const known =
      error instanceof AuditUrlError || error instanceof AuditFetchError;
    console.error(known ? error.message : "Something went wrong.");
    if (!known) console.error(error);
    return 1;
  }
}

process.exitCode = await main(process.argv.slice(2));
