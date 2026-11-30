import { describe, expect, it } from "vitest";
import { AuditUrlError, toAuditUrl, type AuditUrlProblem } from "./audit-url";

const problemOf = (input: string): AuditUrlProblem | null => {
  try {
    toAuditUrl(input);
    return null;
  } catch (error) {
    return error instanceof AuditUrlError ? error.problem : null;
  }
};

describe("toAuditUrl", () => {
  it.each([
    ["joesplumbing.com", "https://joesplumbing.com/"],
    ["  Joesplumbing.COM  ", "https://joesplumbing.com/"],
    ["http://joesplumbing.com", "http://joesplumbing.com/"],
    [
      "https://www.joesplumbing.com/contact?x=1#top",
      "https://www.joesplumbing.com/contact?x=1",
    ],
    ["joesplumbing.com.", "https://joesplumbing.com/"],
    ["https://joesplumbing.com:443/", "https://joesplumbing.com/"],
    ["bäckerei-müller.de", "https://xn--bckerei-mller-bfb28a.de/"],
  ])("turns %j into %s", (input, expected) => {
    expect(toAuditUrl(input).href).toBe(expected);
  });

  it.each<[string, AuditUrlProblem]>([
    ["", "empty"],
    ["   ", "empty"],
    [`${"a".repeat(2050)}.com`, "too-long"],
    ["not a website", "invalid"],
    ["javascript:alert(1)", "invalid"],
    ["ftp://joesplumbing.com", "protocol"],
    ["file:///etc/passwd", "protocol"],
    ["https://user:pass@joesplumbing.com", "credentials"],
    ["joesplumbing.com:8080", "port"],
    ["http://joesplumbing.com:22", "port"],
    ["127.0.0.1", "ip-address"],
    ["127.1", "ip-address"],
    ["2130706433", "ip-address"],
    ["0x7f.0.0.1", "ip-address"],
    ["http://[::1]/", "ip-address"],
    ["8.8.8.8", "ip-address"],
    ["localhost", "not-public"],
    ["intranet", "not-public"],
    ["printer.local", "not-public"],
    ["db.internal", "not-public"],
    ["app.localhost", "not-public"],
    ["joesplumbing.example", "not-public"],
  ])("refuses %j (%s)", (input, problem) => {
    expect(problemOf(input)).toBe(problem);
  });

  it("explains each problem in plain English", () => {
    const error = new AuditUrlError("port");
    expect(error.message).toBe(
      "Only websites on the standard web ports can be checked.",
    );
  });
});
