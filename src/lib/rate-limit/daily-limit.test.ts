import { describe, expect, it } from "vitest";
import { checkDailyLimit, type Limiter } from "./daily-limit";

const RESET = 1_800_000_000_000;

/** A stand-in limiter that allows `allowance` calls, then refuses. */
function fakeLimiter(allowance: number) {
  const ids: string[] = [];
  const limiter: Limiter = {
    async limit(id) {
      ids.push(id);
      return { success: ids.length <= allowance, reset: RESET };
    },
  };
  return { limiter, ids };
}

describe("checkDailyLimit", () => {
  it("allows a check when both allowances have room", async () => {
    const visitor = fakeLimiter(10);
    const site = fakeLimiter(500);
    const result = await checkDailyLimit(
      { visitor: visitor.limiter, site: site.limiter },
      "abc",
    );
    expect(result).toEqual({ allowed: true });
    expect(visitor.ids).toEqual(["abc"]);
    expect(site.ids).toEqual(["all"]);
  });

  it("refuses for the visitor without touching the site's count", async () => {
    const visitor = fakeLimiter(0);
    const site = fakeLimiter(500);
    const result = await checkDailyLimit(
      { visitor: visitor.limiter, site: site.limiter },
      "abc",
    );
    expect(result).toEqual({ allowed: false, scope: "visitor", reset: RESET });
    expect(site.ids).toEqual([]);
  });

  it("refuses for the site when its allowance is used up", async () => {
    const result = await checkDailyLimit(
      { visitor: fakeLimiter(10).limiter, site: fakeLimiter(0).limiter },
      "abc",
    );
    expect(result).toEqual({ allowed: false, scope: "site", reset: RESET });
  });
});
