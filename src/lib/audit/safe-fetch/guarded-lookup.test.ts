import type { LookupAddress } from "node:dns";
import { describe, expect, it, vi } from "vitest";
import {
  BlockedAddressError,
  createGuardedLookup,
  withMissingCheck,
} from "./guarded-lookup";

const fakeResolve =
  (table: Record<string, LookupAddress[]>) => async (host: string) => {
    if (!(host in table))
      throw Object.assign(new Error("not found"), { code: "ENOTFOUND" });
    return table[host];
  };

const table: Record<string, LookupAddress[]> = {
  "public.com": [{ address: "93.184.215.14", family: 4 }],
  "dual.com": [
    { address: "93.184.215.14", family: 4 },
    { address: "2606:4700::1111", family: 6 },
  ],
  "internal.com": [{ address: "10.0.0.5", family: 4 }],
  "metadata.com": [{ address: "169.254.169.254", family: 4 }],
  "sneaky.com": [
    { address: "93.184.215.14", family: 4 },
    { address: "127.0.0.1", family: 4 },
  ],
  "mapped.com": [{ address: "::ffff:127.0.0.1", family: 6 }],
  "empty.com": [],
};

const run = (host: string, options: { all?: boolean; family?: number } = {}) =>
  new Promise<{ error: Error | null; result: unknown }>((done) => {
    createGuardedLookup(fakeResolve(table))(
      host,
      options,
      (error, address, family) =>
        done({ error, result: options.all ? address : { address, family } }),
    );
  });

describe("createGuardedLookup", () => {
  it("returns a public address", async () => {
    expect(await run("public.com")).toEqual({
      error: null,
      result: { address: "93.184.215.14", family: 4 },
    });
  });

  it("returns every public address when asked for all", async () => {
    const { error, result } = await run("dual.com", { all: true });
    expect(error).toBeNull();
    expect(result).toHaveLength(2);
  });

  it("honours a requested address family", async () => {
    const { result } = await run("dual.com", { family: 6 });
    expect(result).toEqual({ address: "2606:4700::1111", family: 6 });
  });

  it.each(["internal.com", "metadata.com", "mapped.com", "empty.com"])(
    "blocks %s",
    async (host) => {
      const { error } = await run(host);
      expect(error).toBeInstanceOf(BlockedAddressError);
    },
  );

  it("blocks a name that mixes a private address in with public ones", async () => {
    const { error } = await run("sneaky.com", { all: true });
    expect(error).toBeInstanceOf(BlockedAddressError);
  });

  it("passes DNS failures through", async () => {
    const { error } = await run("missing.com");
    expect((error as NodeJS.ErrnoException).code).toBe("ENOTFOUND");
  });
});

describe("withMissingCheck", () => {
  // How Vercel's lookup reports a domain that doesn't exist.
  const busy = async (): Promise<LookupAddress[]> => {
    throw Object.assign(new Error("busy"), { code: "EBUSY" });
  };
  const codeOf = (promise: Promise<unknown>) =>
    promise.catch((e: NodeJS.ErrnoException) => e.code);

  it("reports a code it can't read as not found when DNS confirms it", async () => {
    const resolve = withMissingCheck(busy, async () => true);
    expect(await codeOf(resolve("gone.com"))).toBe("ENOTFOUND");
  });

  it("passes the code on when DNS doesn't confirm it", async () => {
    const resolve = withMissingCheck(busy, async () => false);
    expect(await codeOf(resolve("real.com"))).toBe("EBUSY");
  });

  it("doesn't ask DNS again about a code it already reads", async () => {
    const confirm = vi.fn(async () => true);
    const resolve = withMissingCheck(fakeResolve(table), confirm);
    expect(await codeOf(resolve("missing.com"))).toBe("ENOTFOUND");
    expect(confirm).not.toHaveBeenCalled();
  });
});
