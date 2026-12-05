import { cannotTell, type AsyncCheck } from "@/lib/audit/checks/check";
import { siteLinks, type SiteLink } from "@/lib/audit/checks/trust/site-links";
import type { LinkStatus } from "@/lib/audit/safe-fetch/link-checker";

const MAX_LINKS = 20;
const AT_ONCE = 4;
/** Stop starting new link checks after this, so one slow site can't stall the audit. */
const BUDGET_MS = 20_000;

type Checked = SiteLink & { result: LinkStatus };

/** Checks links a few at a time; links not reached within the budget are left out. */
async function checkAll(
  links: SiteLink[],
  check: (url: string) => Promise<LinkStatus>,
) {
  const deadline = Date.now() + BUDGET_MS;
  const queue = [...links];
  const done: Checked[] = [];
  const worker = async () => {
    for (
      let link = queue.shift();
      link && Date.now() < deadline;
      link = queue.shift()
    ) {
      done.push({ ...link, result: await check(link.url) });
    }
  };
  await Promise.all(Array.from({ length: AT_ONCE }, worker));
  return done;
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Do the links to other pages on the site work? Checks up to 20, through the
 * safe fetcher. Only clear errors count as broken; links the site refused or
 * didn't answer are "couldn't check", and if none could be checked we say so.
 */
export const workingLinks: AsyncCheck = {
  id: "working-links",
  name: "Links work",
  category: "trust",
  source: "our-check",
  async runAsync(page, { checkLink }) {
    const all = siteLinks(page);
    if (all.length === 0) {
      if (page.scriptBuilt)
        return cannotTell(
          "This page shows its links using scripts, which we don’t run.",
        );
      return {
        status: "passed",
        title: "All links work",
        details: "There are no links to other pages on this site.",
      };
    }
    const checked = await checkAll(all.slice(0, MAX_LINKS), checkLink);
    const broken = checked.filter((c) => c.result.state === "broken");
    const works = checked.filter((c) => c.result.state === "works");
    const notChecked =
      all.slice(0, MAX_LINKS).length - broken.length - works.length;
    const scope =
      all.length > MAX_LINKS
        ? ` (the first ${MAX_LINKS} of ${all.length})`
        : "";
    const unsure = notChecked
      ? ` ${plural(notChecked, "link")} couldn’t be checked.`
      : "";

    if (broken.length > 0) {
      const list = broken
        .slice(0, 5)
        .map(
          (b) =>
            `“${b.text}” → ${new URL(b.url).pathname} (${b.result.state === "broken" ? b.result.reason : ""})`,
        )
        .join("; ");
      return {
        status: "warning",
        title:
          broken.length === 1
            ? "A link is broken"
            : `${broken.length} links are broken`,
        meaning:
          "Visitors who click them land on an error page, which makes the site look neglected.",
        fix: "Fix or remove each broken link.",
        details: `${list}.${unsure}`,
      };
    }
    if (works.length === 0) {
      return cannotTell("The site didn’t let us check its links.");
    }
    return {
      status: "passed",
      title: "All links work",
      details: `${plural(works.length, "link")} to other pages checked${scope}.${unsure}`,
    };
  },
};
