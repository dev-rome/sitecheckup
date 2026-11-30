import { createServer, type RequestListener, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import type { LookupAddress } from "node:dns";
import { isBlockedAddress } from "@/lib/audit/blocked-addresses";
import type { SafeFetchOptions } from "@/lib/audit/safe-fetch/safe-fetch";

/**
 * Test helpers only. A local HTTP server, plus fetch options that let the
 * fetcher reach it: "site.com" resolves to 127.0.0.1, and only that one
 * loopback address is allowed. Everything else uses the real rules.
 */
export async function startServer(handler: RequestListener) {
  const server: Server = createServer(handler);
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address() as AddressInfo;
  return {
    url: (path = "/") => `http://site.com:${port}${path}`,
    close: () => new Promise<void>((done) => server.close(() => done())),
  };
}

const ADDRESS_BOOK: Record<string, LookupAddress[]> = {
  "site.com": [{ address: "127.0.0.1", family: 4 }],
  "internal.com": [{ address: "10.0.0.5", family: 4 }],
  "metadata.com": [{ address: "169.254.169.254", family: 4 }],
};

export const testOptions: SafeFetchOptions = {
  resolve: async (host) => {
    const found = ADDRESS_BOOK[host];
    if (!found)
      throw Object.assign(new Error("not found"), { code: "ENOTFOUND" });
    return found;
  },
  isBlocked: (ip) => ip !== "127.0.0.1" && isBlockedAddress(ip),
  // The test server needs a port, which the real rules refuse.
  validateUrl: (input) => {
    const url = new URL(input);
    if (url.protocol !== "http:" && url.protocol !== "https:")
      throw new Error("protocol");
    return url;
  },
};
