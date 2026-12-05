import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import type { LookupFunction } from "node:net";
import { isBlockedAddress } from "@/lib/audit/blocked-addresses";
import { isConfirmedMissing } from "@/lib/audit/safe-fetch/confirm-missing";

/** Resolves a host name to every address it points at (A and AAAA). */
export type Resolve = (hostname: string) => Promise<LookupAddress[]>;

const lookupAll: Resolve = (hostname) =>
  new Promise((resolve, reject) => {
    dnsLookup(hostname, { all: true, verbatim: true }, (error, addresses) =>
      error ? reject(error) : resolve(addresses),
    );
  });

/** Lookup failures `toFetchError` already reads. */
const READABLE_CODES = new Set(["ENOTFOUND", "EAI_AGAIN", "EAI_NONAME"]);

/**
 * Wraps a resolver so a lookup failure we can't read becomes ENOTFOUND, but
 * only when DNS confirms the name doesn't exist. Otherwise the original
 * error goes on, and the visitor hears "couldn't reach", not a guess.
 */
export function withMissingCheck(
  resolve: Resolve,
  confirm: (hostname: string) => Promise<boolean> = isConfirmedMissing,
): Resolve {
  return async (hostname) => {
    try {
      return await resolve(hostname);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException | null)?.code ?? "";
      if (!READABLE_CODES.has(code) && (await confirm(hostname))) {
        throw Object.assign(new Error(`${hostname} doesn't exist`), {
          code: "ENOTFOUND",
        });
      }
      throw error;
    }
  };
}

export const systemResolve = withMissingCheck(lookupAll);

/** Raised when a name points at an address the audit must not connect to. */
export class BlockedAddressError extends Error {
  readonly code = "ERR_BLOCKED_ADDRESS";
  readonly hostname: string;

  constructor(hostname: string) {
    super(`${hostname} points at an address that isn't on the public internet`);
    this.name = "BlockedAddressError";
    this.hostname = hostname;
  }
}

/**
 * A `lookup` for sockets that only ever hands back checked addresses. Every
 * address the name resolves to must be public; one private answer blocks the
 * whole name, so a site can't mix in an internal address. Because the socket
 * connects to exactly what this returns, there's no gap between "checked" and
 * "connected" for DNS rebinding to slip through.
 */
export function createGuardedLookup(
  resolve: Resolve = systemResolve,
  isBlocked: (address: string) => boolean = isBlockedAddress,
): LookupFunction {
  return (hostname, options, callback) => {
    resolve(hostname).then(
      (addresses) => {
        if (
          addresses.length === 0 ||
          addresses.some((a) => isBlocked(a.address))
        ) {
          callback(new BlockedAddressError(hostname), "", 0);
          return;
        }
        const wanted = options.family
          ? addresses.filter((a) => a.family === options.family)
          : addresses;
        const usable = wanted.length > 0 ? wanted : addresses;
        if (options.all) {
          (callback as unknown as (e: null, a: LookupAddress[]) => void)(
            null,
            usable,
          );
        } else {
          callback(null, usable[0].address, usable[0].family);
        }
      },
      (error: NodeJS.ErrnoException) => callback(error, "", 0),
    );
  };
}
