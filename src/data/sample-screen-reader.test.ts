import { describe, expect, it } from "vitest";
import { readAloud } from "@/lib/audit/page/screen-reader";
import { testPage } from "@/lib/audit/page/test-page";
import { JOE_HOME_PAGE } from "./joe-home-page";
import { sampleFindings } from "./sample-findings";
import { sampleScreenReader } from "./sample-screen-reader";

const { items } = sampleScreenReader;
const flagged = (role: string) =>
  items.filter((i) => i.role === role && i.problem);

describe("Joe's screen-reader list", () => {
  it("is exactly what the real engine says about Joe's home page", () => {
    expect(readAloud(testPage(JOE_HOME_PAGE))).toEqual(sampleScreenReader);
  });

  it("flags the 8 undescribed images his findings mention", () => {
    expect(sampleFindings.find((f) => f.id === "image-alt")?.title).toBe(
      "8 images have no description",
    );
    expect(flagged("image")).toHaveLength(8);
  });

  it("flags the one unlabelled field his findings mention", () => {
    expect(sampleFindings.find((f) => f.id === "form-labels")?.title).toBe(
      "A form field has no label",
    );
    expect(flagged("field")).toHaveLength(1);
  });

  it("reads out his two “click here” links", () => {
    expect(items.filter((i) => i.says === "Link, click here")).toHaveLength(2);
  });
});
