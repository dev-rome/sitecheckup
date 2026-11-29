import { describe, expect, it } from "vitest";
import { delayStyle } from "./motion";

describe("delayStyle", () => {
  it("sets one delay in seconds", () => {
    expect(delayStyle(0.2)).toEqual({ animationDelay: "0.2s" });
  });

  it("lists several delays for several animations", () => {
    expect(delayStyle(0.4, 1.15)).toEqual({ animationDelay: "0.4s, 1.15s" });
  });

  it("rounds floating-point sums to milliseconds", () => {
    expect(delayStyle(0.1 + 0.2)).toEqual({ animationDelay: "0.3s" });
  });
});
