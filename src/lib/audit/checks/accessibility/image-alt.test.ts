import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { imageAlt } from "./image-alt";

const run = (body: string) => imageAlt.run(testPage(`<body>${body}</body>`));

describe("image-alt", () => {
  it.each([
    '<img src="van.jpg" alt="Our van">',
    '<img src="swirl.png" alt="">',
    '<img src="logo.svg" aria-label="Joe’s Plumbing">',
    '<img src="team.jpg" title="Our team">',
    '<img src="line.png" role="presentation">',
    '<img src="x.png" aria-hidden="true">',
    '<div hidden><img src="x.png"></div>',
    '<noscript><img src="pixel.gif"></noscript>',
  ])("passes %s", (img) => {
    expect(run(img).status).toBe("passed");
  });

  it("lists images with no description by file name", () => {
    expect(
      run(
        '<img src="/img/van.jpg?v=2"><img src="team.jpg"><img src="ok.jpg" alt="ok">',
      ),
    ).toMatchObject({
      status: "serious",
      title: "2 images have no description",
      details: "Missing: “van.jpg”, “team.jpg”.",
    });
  });

  it("counts an image button with no description", () => {
    expect(run('<input type="image" src="go.png">').status).toBe("serious");
  });

  it("says when there are no images", () => {
    expect(run(`<p>${"Plumbing. ".repeat(30)}</p>`)).toMatchObject({
      status: "passed",
      details: "There are no images on the page.",
    });
  });
});
