import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { pageLanguage } from "./page-language";

const run = (htmlTag: string) =>
  pageLanguage.run(
    testPage(`<!doctype html>${htmlTag}<body><p>x</p></body></html>`),
  );

describe("page-language", () => {
  it.each([
    '<html lang="en">',
    '<html lang="en-US">',
    '<html lang="es">',
    '<html lang="zh-Hant">',
  ])("passes %s", (tag) => {
    expect(run(tag).status).toBe("passed");
  });

  it.each([
    ["<html>", "Page language isn’t set"],
    ['<html lang="">', "Page language isn’t set"],
    ['<html lang="english">', "Page language isn’t valid"],
    ['<html lang="en_US">', "Page language isn’t valid"],
  ])("flags %s", (tag, title) => {
    expect(run(tag)).toMatchObject({ status: "serious", title });
  });
});
