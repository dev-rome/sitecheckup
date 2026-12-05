import { describe, expect, it } from "vitest";
import { formLabels } from "@/lib/audit/checks/accessibility/form-labels";
import { imageAlt } from "@/lib/audit/checks/accessibility/image-alt";
import { testPage } from "@/lib/audit/page/test-page";
import { MAX_ITEMS, readAloud } from "./screen-reader";

const page = (body: string) => testPage(`<body>${body}</body>`);
const said = (body: string) => readAloud(page(body))?.items.map((i) => i.says);

describe("readAloud", () => {
  it("reads headings, links, buttons, images and fields in page order", () => {
    expect(
      said(`
        <h1>Joe’s Plumbing</h1>
        <a href="/book">Book a repair</a>
        <img src="van.jpg" alt="Our van">
        <label for="e">Email</label><input id="e" type="email">
        <select aria-label="Service"><option>Leak</option></select>
        <input type="checkbox" aria-label="Urgent">
        <button>Send</button>
      `),
    ).toEqual([
      "Heading level 1, Joe’s Plumbing",
      "Link, Book a repair",
      "Image, Our van",
      "Edit text, Email",
      "Combo box, Service",
      "Checkbox, Urgent",
      "Button, Send",
    ]);
  });

  it("gives each heading its level", () => {
    const view = readAloud(
      page('<h3>Hours</h3><div role="heading" aria-level="4">Sundays</div>'),
    );
    expect(view?.items.map((i) => i.level)).toEqual([3, 4]);
  });

  it("counts a header and footer as landmarks only at page level", () => {
    expect(
      said(`
        <header>Top</header>
        <nav aria-label="Main menu"><a href="/">Home</a></nav>
        <main><article><header>Post</header><footer>By Joe</footer></article></main>
        <footer>Bottom</footer>
      `),
    ).toEqual([
      "Banner landmark",
      "Navigation landmark, Main menu",
      "Link, Home",
      "Main landmark",
      "Content info landmark",
    ]);
  });

  it("counts a section or form as a landmark only when it has a name", () => {
    expect(
      said(
        '<section>Plain</section><section aria-label="Reviews">x</section><form>x</form><form aria-label="Quote">x</form>',
      ),
    ).toEqual(["Region landmark, Reviews", "Form landmark, Quote"]);
  });

  it("skips hidden things, decorative images and an image a link reads", () => {
    expect(
      said(`
        <a href="/" class="hidden">Gone</a>
        <div aria-hidden="true"><button>Close</button></div>
        <img src="line.png" alt="">
        <img src="dot.png" role="presentation">
        <a href="/"><img src="logo.png" alt="Joe’s Plumbing home"></a>
      `),
    ).toEqual(["Link, Joe’s Plumbing home"]);
  });

  it("flags what a screen-reader user would trip over", () => {
    const items = readAloud(
      page(`
        <img src="IMG_2041.jpg">
        <input type="email" placeholder="Email">
        <input type="tel">
        <a href="/fb"><svg></svg></a>
        <button><svg></svg></button>
      `),
    )?.items;
    expect(items?.map(({ says, problem }) => [says, problem])).toEqual([
      ["Image", expect.stringMatching(/No description/)],
      ["Edit text, Email", expect.stringMatching(/Only a placeholder/)],
      ["Edit text", expect.stringMatching(/No label/)],
      ["Link", expect.stringMatching(/web address/)],
      ["Button", expect.stringMatching(/just says “button”/)],
    ]);
  });

  it("flags the same images and fields as our checks", () => {
    const html = `
      <img src="a.jpg"><img src="b.jpg" alt="Van"><img src="c.jpg" title="Team">
      <input name="n"><label>Phone <input name="p"></label><input placeholder="Zip">
    `;
    const problems = readAloud(page(html))?.items.filter((i) => i.problem);
    expect(problems?.filter((i) => i.role === "image")).toHaveLength(
      imageAlt.run(page(html)).status === "serious" ? 1 : 0,
    );
    expect(formLabels.run(page(html))).toMatchObject({
      title: "2 form fields have no label",
    });
    expect(problems?.filter((i) => i.role === "field")).toHaveLength(2);
  });

  it(`lists at most ${MAX_ITEMS} things and says how many more there are`, () => {
    const links = Array.from(
      { length: MAX_ITEMS + 5 },
      (_, i) => `<a href="/${i}">Page ${i}</a>`,
    ).join("");
    const view = readAloud(page(links));
    expect(view?.items).toHaveLength(MAX_ITEMS);
    expect(view?.more).toBe(5);
  });

  it("gives nothing for a page built by scripts, whose content we can't see", () => {
    expect(readAloud(page('<div id="root"></div>'))).toBeNull();
  });
});
