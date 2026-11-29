import { describe, expect, it } from "vitest";
import { formatDate, formatMoney, formatPercent, formatRate } from "./format";

describe("formatMoney", () => {
  it("formats whole dollars with thousands separators", () => {
    expect(formatMoney(1140)).toBe("$1,140");
    expect(formatMoney(5400)).toBe("$5,400");
  });

  it("rounds to the nearest dollar", () => {
    expect(formatMoney(449.6)).toBe("$450");
  });
});

describe("formatPercent", () => {
  it("formats a 0–1 share as a whole percentage", () => {
    expect(formatPercent(0.03)).toBe("3%");
    expect(formatPercent(0.35)).toBe("35%");
  });
});

describe("formatRate", () => {
  it("keeps one decimal place for half steps", () => {
    expect(formatRate(0.035)).toBe("3.5%");
    expect(formatRate(0.03)).toBe("3%");
  });
});

describe("formatDate", () => {
  it("formats an ISO date as day, short month, year", () => {
    expect(formatDate("2026-11-28")).toBe("28 Nov 2026");
  });

  it("doesn't shift the day across time zones", () => {
    expect(formatDate("2026-01-01")).toBe("1 Jan 2026");
  });
});
