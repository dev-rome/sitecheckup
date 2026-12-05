import { describe, expect, it } from "vitest";
import { amountFrom } from "./amount";

describe("amountFrom", () => {
  it("reads numbers the way people type them", () => {
    expect(amountFrom("1200")).toBe(1200);
    expect(amountFrom("1,200")).toBe(1200);
    expect(amountFrom(" $450 ")).toBe(450);
    expect(amountFrom("$1,250.50")).toBe(1250.5);
  });

  it("treats a blank field as no number, so typical numbers are used", () => {
    expect(amountFrom(null)).toBeUndefined();
    expect(amountFrom("")).toBeUndefined();
    expect(amountFrom("   ")).toBeUndefined();
  });

  it("passes anything else on as typed, for the endpoint to explain", () => {
    expect(amountFrom("lots")).toBe("lots");
    expect(amountFrom("12abc")).toBe("12abc");
    expect(amountFrom("1.2.3")).toBe("1.2.3");
  });
});
