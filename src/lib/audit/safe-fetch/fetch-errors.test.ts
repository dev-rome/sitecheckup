import { describe, expect, it } from "vitest";
import { errorCodes, toFetchError } from "./fetch-errors";

/** A fetch failure the way undici reports it: the real cause is nested. */
const wrapped = (code: string) =>
  new TypeError("fetch failed", {
    cause: Object.assign(new Error("inner"), {
      code: "UND_ERR_SOCKET",
      errors: [Object.assign(new Error("dns"), { code })],
    }),
  });

describe("errorCodes", () => {
  it("finds codes nested in the cause and in grouped errors", () => {
    expect(errorCodes(wrapped("ENOTFOUND"))).toEqual(
      expect.arrayContaining(["TypeError", "UND_ERR_SOCKET", "ENOTFOUND"]),
    );
  });
});

describe("toFetchError", () => {
  it("sorts a missing name as not found", () => {
    expect(toFetchError(wrapped("ENOTFOUND")).problem).toBe("not-found");
  });

  it("calls anything it doesn't know unreachable", () => {
    expect(toFetchError(wrapped("ESOMETHINGNEW")).problem).toBe("unreachable");
  });
});
