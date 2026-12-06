import { describe, expect, it } from "vitest";
import { clientIp, visitorId } from "./visitor-id";

describe("clientIp", () => {
  it("reads Vercel's x-real-ip first", () => {
    const headers = new Headers({
      "x-real-ip": "203.0.113.7",
      "x-forwarded-for": "198.51.100.1",
    });
    expect(clientIp(headers)).toBe("203.0.113.7");
  });

  it("falls back to the first x-forwarded-for address", () => {
    const headers = new Headers({
      "x-forwarded-for": " 198.51.100.1 , 10.0.0.1",
    });
    expect(clientIp(headers)).toBe("198.51.100.1");
  });

  it("gives null when neither header is there", () => {
    expect(clientIp(new Headers())).toBeNull();
  });
});

describe("visitorId", () => {
  it("gives the same id for the same address and secret", () => {
    expect(visitorId("203.0.113.7", "s")).toBe(visitorId("203.0.113.7", "s"));
  });

  it("differs by address and by secret", () => {
    const id = visitorId("203.0.113.7", "s");
    expect(visitorId("203.0.113.8", "s")).not.toBe(id);
    expect(visitorId("203.0.113.7", "t")).not.toBe(id);
  });

  it("never contains the address itself", () => {
    expect(visitorId("203.0.113.7", "s")).not.toContain("203");
  });
});
