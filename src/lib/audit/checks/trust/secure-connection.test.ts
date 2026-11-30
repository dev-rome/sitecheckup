import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { secureConnection } from "./secure-connection";

describe("secure-connection", () => {
  it("passes an https page", () => {
    expect(
      secureConnection.run(testPage("<p>x</p>", "https://joesplumbing.com/"))
        .status,
    ).toBe("passed");
  });

  it("flags a plain http page as serious", () => {
    expect(
      secureConnection.run(testPage("<p>x</p>", "http://joesplumbing.com/")),
    ).toMatchObject({
      status: "serious",
      title: "Not a secure connection",
    });
  });
});
