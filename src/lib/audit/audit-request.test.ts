import { describe, expect, it } from "vitest";
import {
  AuditRequestError,
  MAX_BODY_BYTES,
  isSameOrigin,
  parseAuditRequest,
  readJsonBody,
} from "./audit-request";
import { AuditUrlError } from "./audit-url";

describe("parseAuditRequest", () => {
  it("accepts a site, a business type and the visitor's own numbers", () => {
    expect(
      parseAuditRequest({
        site: "pipepros.com",
        type: "home-services",
        visitors: 1200,
        value: 450,
      }),
    ).toEqual({
      site: "pipepros.com",
      businessType: "home-services",
      visitorsPerMonth: 1200,
      averageJobValue: 450,
    });
  });

  it("uses 'other' and the type's own numbers when they're left out", () => {
    expect(parseAuditRequest({ site: "pipepros.com" })).toEqual({
      site: "pipepros.com",
      businessType: "other",
      visitorsPerMonth: undefined,
      averageJobValue: undefined,
    });
  });

  it("refuses an address our rules won't check, before anything runs", () => {
    expect(() => parseAuditRequest({ site: "" })).toThrow(AuditUrlError);
    expect(() => parseAuditRequest({ site: "http://127.0.0.1" })).toThrow(
      AuditUrlError,
    );
    expect(() => parseAuditRequest({ site: 42 })).toThrow(AuditUrlError);
  });

  it("refuses a body that isn't an object", () => {
    expect(() => parseAuditRequest(null)).toThrow(AuditRequestError);
    expect(() => parseAuditRequest("pipepros.com")).toThrow(AuditRequestError);
  });

  it("refuses an unknown business type", () => {
    expect(() =>
      parseAuditRequest({ site: "pipepros.com", type: "casino" }),
    ).toThrow("Pick a business type from the list.");
  });

  it("refuses estimate numbers that are zero, negative, text or absurd", () => {
    for (const visitors of [0, -5, "400", Number.NaN, 10_000_001]) {
      expect(() =>
        parseAuditRequest({ site: "pipepros.com", visitors }),
      ).toThrow(/Visitors per month/);
    }
    expect(() =>
      parseAuditRequest({ site: "pipepros.com", value: 1_000_001 }),
    ).toThrow(/Average job value/);
  });
});

const post = (body: BodyInit, headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/audit", { method: "POST", body, headers });

describe("readJsonBody", () => {
  it("reads a JSON body", async () => {
    await expect(
      readJsonBody(post('{"site":"pipepros.com"}')),
    ).resolves.toEqual({ site: "pipepros.com" });
  });

  it("refuses a body that isn't JSON", async () => {
    await expect(readJsonBody(post("site=pipepros.com"))).rejects.toThrow(
      "That request couldn’t be read.",
    );
  });

  it("refuses a body over the limit, whatever its length header says", async () => {
    const big = JSON.stringify({ site: "x".repeat(MAX_BODY_BYTES) });
    await expect(readJsonBody(post(big))).rejects.toThrow(
      "That request is too big.",
    );
    await expect(
      readJsonBody(
        post("{}", { "content-length": String(MAX_BODY_BYTES + 1) }),
      ),
    ).rejects.toThrow("That request is too big.");
  });
});

describe("isSameOrigin", () => {
  const from = (headers: Record<string, string>) =>
    isSameOrigin(post("{}", headers));

  it("allows a page on the same host", () => {
    expect(
      from({ origin: "https://sitecheckup.app", host: "sitecheckup.app" }),
    ).toBe(true);
    expect(
      from({
        origin: "https://sitecheckup.app",
        host: "internal:3000",
        "x-forwarded-host": "sitecheckup.app",
      }),
    ).toBe(true);
  });

  it("refuses other sites and requests with no origin", () => {
    expect(
      from({ origin: "https://evil.example", host: "sitecheckup.app" }),
    ).toBe(false);
    expect(from({ host: "sitecheckup.app" })).toBe(false);
    expect(from({ origin: "null", host: "sitecheckup.app" })).toBe(false);
  });
});
