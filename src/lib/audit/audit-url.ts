import { isIP } from "node:net";

/** Why an address can't be checked, each with words a visitor can act on. */
export const AUDIT_URL_PROBLEMS = {
  empty: "Enter your website’s address.",
  "too-long": "That address is too long.",
  invalid: "That doesn’t look like a website address.",
  protocol: "Only website addresses (http or https) can be checked.",
  credentials: "Remove the username or password from the address.",
  port: "Only websites on the standard web ports can be checked.",
  "ip-address":
    "Enter your website’s name, like yourbusiness.com, not a number address.",
  "not-public":
    "That address isn’t on the public internet, so it can’t be checked.",
} as const;

export type AuditUrlProblem = keyof typeof AUDIT_URL_PROBLEMS;

export class AuditUrlError extends Error {
  readonly problem: AuditUrlProblem;

  constructor(problem: AuditUrlProblem) {
    super(AUDIT_URL_PROBLEMS[problem]);
    this.name = "AuditUrlError";
    this.problem = problem;
  }
}

const MAX_LENGTH = 2048;

/** Names that never reach the public internet (local networks, reserved TLDs). */
const PRIVATE_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".lan",
  ".home.arpa",
  ".test",
  ".example",
  ".invalid",
];

/**
 * Turns what a visitor typed into the address the audit will fetch, or throws
 * an `AuditUrlError`. Adds `https://` when no scheme is given; allows only
 * http(s) on the standard ports, with no login details; and accepts only
 * public domain names. Number addresses are refused here: even public ones
 * aren't how a local business is found, and refusing them removes a whole
 * class of tricks (`127.1`, `2130706433`, `[::1]`). Domain names are checked
 * again when connecting, because a name can point anywhere.
 */
export function toAuditUrl(input: string): URL {
  const text = input.trim();
  if (text === "") throw new AuditUrlError("empty");
  if (text.length > MAX_LENGTH) throw new AuditUrlError("too-long");

  let url: URL;
  try {
    url = new URL(text.includes("://") ? text : `https://${text}`);
  } catch {
    throw new AuditUrlError("invalid");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new AuditUrlError("protocol");
  }
  if (url.username || url.password) throw new AuditUrlError("credentials");
  if (url.port !== "") throw new AuditUrlError("port");

  const host = url.hostname.replace(/\.$/, "");
  if (host.startsWith("[") || isIP(host) !== 0) {
    throw new AuditUrlError("ip-address");
  }
  if (
    !host.includes(".") ||
    PRIVATE_SUFFIXES.some((suffix) => host.endsWith(suffix))
  ) {
    throw new AuditUrlError("not-public");
  }

  url.hostname = host;
  url.hash = "";
  return url;
}
