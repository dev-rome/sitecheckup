import { describe, expect, it } from "vitest";
import { testPage } from "./test-page";

describe("readPage", () => {
  it("parses messy markup the way a browser does", () => {
    const page = testPage(
      "<title>Joe’s</title><p>One<p>Two<table><td>Cell</table>",
    );
    expect(page.$("title").text()).toBe("Joe’s");
    expect(page.$("p")).toHaveLength(2);
    expect(page.$("table tbody tr td").text()).toBe("Cell");
  });

  it("keeps only text a visitor can read", () => {
    const page = testPage(
      "<body><h1>Joe’s  Plumbing</h1><script>var x=1</script><style>p{}</style><noscript>Turn on JS</noscript><p>Call\n 555-0142</p></body>",
    );
    expect(page.text).toBe("Joe’s Plumbing Call 555-0142");
  });

  it("keeps words apart across blocks but not inside inline tags", () => {
    const page = testPage(
      "<footer><p>© 2017</p><div>Joe<b>’s</b> Plumbing</div><ul><li>Mon</li><li>Tue</li></ul>Call<br>555-0142</footer>",
    );
    expect(page.text).toBe("© 2017 Joe’s Plumbing Mon Tue Call 555-0142");
  });

  it("resolves relative links against the real page address", () => {
    const page = testPage(
      '<a href="/contact">Contact</a>',
      "https://joesplumbing.com/home/",
    );
    expect(page.$("a").prop("href")).toBe("https://joesplumbing.com/contact");
  });

  it("spots a page that only shows content after scripts run", () => {
    const shell = testPage(
      '<body><div id="root"></div><script src="/app.js"></script></body>',
    );
    const real = testPage(
      `<body><p>${"Joe’s Plumbing fixes leaks. ".repeat(10)}</p><script>x()</script></body>`,
    );
    const tiny = testPage("<body><p>Coming soon</p></body>");
    const tracked = testPage(
      '<body><h1>Example</h1><p>A small page.</p><script src="/s.js"></script></body>',
    );
    const notice = testPage(
      "<body><noscript>Please enable JavaScript.</noscript><script src=/a.js></script></body>",
    );
    expect(shell.scriptBuilt).toBe(true);
    expect(notice.scriptBuilt).toBe(true);
    expect(real.scriptBuilt).toBe(false);
    expect(tiny.scriptBuilt).toBe(false);
    expect(tracked.scriptBuilt).toBe(false);
  });

  it("knows whether the final page was served securely", () => {
    expect(testPage("<p>x</p>", "https://joesplumbing.com/").secure).toBe(true);
    expect(testPage("<p>x</p>", "http://joesplumbing.com/").secure).toBe(false);
  });
});
