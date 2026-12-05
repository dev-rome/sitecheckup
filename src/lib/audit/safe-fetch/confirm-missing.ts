import { promises as dns } from "node:dns";

/** The two address questions we put to DNS directly. */
export interface AddressResolver {
  resolve4(hostname: string): Promise<unknown>;
  resolve6(hostname: string): Promise<unknown>;
}

const directResolver = (): AddressResolver =>
  new dns.Resolver({ timeout: 2000, tries: 1 });

const isNotFound = (result: PromiseSettledResult<unknown>) =>
  result.status === "rejected" &&
  (result.reason as NodeJS.ErrnoException | null)?.code === "ENOTFOUND";

/**
 * Asks the DNS servers directly whether a name exists. Some hosts' system
 * lookup reports a missing domain with a code that could mean anything (on
 * Vercel, EBUSY), so we only call a domain missing when DNS itself says so
 * for both IPv4 and IPv6. Anything else (an address, no records of a type,
 * a timeout) is not proof, and the answer is false.
 */
export async function isConfirmedMissing(
  hostname: string,
  resolver: AddressResolver = directResolver(),
): Promise<boolean> {
  const results = await Promise.allSettled([
    resolver.resolve4(hostname),
    resolver.resolve6(hostname),
  ]);
  return results.every(isNotFound);
}
