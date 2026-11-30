import { describe, expect, it } from "vitest";
import { findPhoneNumbers, phoneKey } from "./phone-numbers";

describe("findPhoneNumbers", () => {
  it.each([
    "(555) 014-2234",
    "555-014-2234",
    "555.014.2234",
    "555 014 2234",
    "+1 555 014 2234",
    "1-555-014-2234",
  ])("finds %s", (number) => {
    expect(findPhoneNumbers(`Call us on ${number} today`)).toHaveLength(1);
  });

  it("lists each number once, however it's written", () => {
    expect(
      findPhoneNumbers("Call (555) 014-2234 or 555.014.2234 or 555-999-1234"),
    ).toEqual(["(555) 014-2234", "555-999-1234"]);
  });

  it.each([
    "© 2017-2026 Joe’s Plumbing",
    "Order 55501422341",
    "Licence #5550142234",
    "Open 7am–7pm",
    "ZIP 90210-1234",
  ])("ignores %j", (text) => {
    expect(findPhoneNumbers(text)).toEqual([]);
  });
});

describe("phoneKey", () => {
  it("reduces any format to the same ten digits", () => {
    expect(phoneKey("tel:+15550142234")).toBe("5550142234");
    expect(phoneKey("(555) 014-2234")).toBe("5550142234");
  });
});
