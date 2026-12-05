import { describe, expect, it } from "vitest";
import { isConfirmedMissing, type AddressResolver } from "./confirm-missing";

const fails = (code: string) => () =>
  Promise.reject(Object.assign(new Error(code), { code }));
const answers = () => Promise.resolve(["93.184.215.14"]);

const resolver = (
  resolve4: AddressResolver["resolve4"],
  resolve6: AddressResolver["resolve6"],
): AddressResolver => ({ resolve4, resolve6 });

describe("isConfirmedMissing", () => {
  it("is true when DNS can't find the name for IPv4 or IPv6", async () => {
    const dns = resolver(fails("ENOTFOUND"), fails("ENOTFOUND"));
    expect(await isConfirmedMissing("gone.com", dns)).toBe(true);
  });

  it("is false when the name has an address", async () => {
    const dns = resolver(answers, fails("ENODATA"));
    expect(await isConfirmedMissing("v4only.com", dns)).toBe(false);
  });

  it("is false when the name exists but has no address records", async () => {
    const dns = resolver(fails("ENODATA"), fails("ENODATA"));
    expect(await isConfirmedMissing("mail-only.com", dns)).toBe(false);
  });

  it("is false when DNS doesn't answer in time", async () => {
    const dns = resolver(fails("ENOTFOUND"), fails("ETIMEOUT"));
    expect(await isConfirmedMissing("slow.com", dns)).toBe(false);
  });
});
