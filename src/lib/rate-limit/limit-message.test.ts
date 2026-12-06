import { describe, expect, it } from "vitest";
import { limitMessage, timeUntil } from "./limit-message";

const NOW = 1_800_000_000_000;
const MINUTE = 60_000;

describe("timeUntil", () => {
  it("says under an hour for less than 60 minutes", () => {
    expect(timeUntil(NOW + 59 * MINUTE, NOW)).toBe("in under an hour");
  });

  it("rounds to whole hours", () => {
    expect(timeUntil(NOW + 60 * MINUTE, NOW)).toBe("in about 1 hour");
    expect(timeUntil(NOW + 5.6 * 60 * MINUTE, NOW)).toBe("in about 6 hours");
  });
});

describe("limitMessage", () => {
  it("tells a visitor their own allowance is used up", () => {
    expect(limitMessage("visitor", NOW + 6 * 60 * MINUTE, NOW)).toBe(
      "You’ve used today’s 10 free checks. You can run more in about 6 hours.",
    );
  });

  it("says when the whole site has run out", () => {
    expect(limitMessage("site", NOW + 30 * MINUTE, NOW)).toBe(
      "SiteCheckup has run all its free checks for today. Please try again in under an hour.",
    );
  });
});
