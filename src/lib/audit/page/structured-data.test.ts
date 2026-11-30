import { describe, expect, it } from "vitest";
import { readStructuredData, typesOf } from "./structured-data";
import { testPage } from "./test-page";

const ld = (json: string) =>
  `<script type="application/ld+json">${json}</script>`;

describe("readStructuredData", () => {
  it("reads items from plain objects, arrays and @graph", () => {
    const page = testPage(
      ld('{"@type":"Plumber","name":"Joe’s"}') +
        ld('[{"@type":"WebSite"},{"@type":"Organization"}]') +
        ld(
          '{"@context":"https://schema.org","@graph":[{"@type":"LocalBusiness"}]}',
        ),
    );
    const types = readStructuredData(page).items.flatMap(typesOf);
    expect(types).toEqual([
      "Plumber",
      "WebSite",
      "Organization",
      "LocalBusiness",
    ]);
  });

  it("counts broken blocks instead of guessing", () => {
    const page = testPage(
      ld('{"@type":"Plumber",}') + ld('{"@type":"Dentist"}'),
    );
    expect(readStructuredData(page)).toMatchObject({
      brokenBlocks: 1,
      items: [{ "@type": "Dentist" }],
    });
  });

  it("strips full schema.org URLs and handles several types", () => {
    expect(
      typesOf({ "@type": ["https://schema.org/Plumber", "LocalBusiness"] }),
    ).toEqual(["Plumber", "LocalBusiness"]);
  });
});
