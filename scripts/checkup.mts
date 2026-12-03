import { parseArgs } from "node:util";
import { buildReport } from "@/lib/audit/build-report";
import { AuditUrlError } from "@/lib/audit/audit-url";
import { formatReport } from "@/lib/audit/format-report";
import { AuditFetchError } from "@/lib/audit/safe-fetch/fetch-errors";
import { businessTypes } from "@/lib/constants/business-types";

const USAGE = `Usage: npm run checkup -- yoursite.com [--type <business type>]
Business types: ${businessTypes.map((t) => t.id).join(", ")} (default: other)`;

/**
 * Try the audit engine on a real site from the terminal:
 *   npm run checkup -- yoursite.com --type home-services
 * It runs our checks and Google's test the same way the app will. Local use
 * only; Google's checks need PAGESPEED_API_KEY in .env.local.
 */
async function main(argv: string[]) {
  let site: string | undefined;
  let type: string | undefined;
  try {
    const { values, positionals } = parseArgs({
      args: argv,
      options: { type: { type: "string" } },
      allowPositionals: true,
    });
    if (positionals.length !== 1) throw new Error("one site");
    [site] = positionals;
    type = values.type;
  } catch {
    console.error(USAGE);
    return 1;
  }
  if (type !== undefined && !businessTypes.some((t) => t.id === type)) {
    console.error(`Unknown business type “${type}”.\n${USAGE}`);
    return 1;
  }

  console.log(`Checking ${site}… (Google’s test can take up to a minute)\n`);
  try {
    console.log(formatReport(await buildReport(site, { businessType: type })));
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
