import { describe, expect, it } from "vitest";
import { testPage } from "@/lib/audit/page/test-page";
import { businessDetails } from "./business-details";

const ld = (json: object | string) =>
  `<script type="application/ld+json">${typeof json === "string" ? json : JSON.stringify(json)}</script>`;
const run = (html: string) =>
  businessDetails.run(testPage(`<body>${html}</body>`));
const address = { "@type": "PostalAddress", streetAddress: "1 Main St" };

describe("business-details", () => {
  it("passes a local business with name, address and phone", () => {
    expect(
      run(
        ld({
          "@type": "Plumber",
          name: "Joe’s",
          address,
          telephone: "+1-555-014-2234",
        }),
      ),
    ).toMatchObject({
      status: "passed",
      details: "Plumber details with a name and address and phone number.",
    });
  });

  it("finds it inside @graph alongside other types", () => {
    const graph = {
      "@graph": [
        { "@type": "WebSite" },
        { "@type": "LocalBusiness", name: "Joe’s", address },
      ],
    };
    expect(run(ld(graph))).toMatchObject({
      status: "passed",
      details: expect.stringContaining("(no phone number)"),
    });
  });

  it("accepts microdata", () => {
    expect(
      run(
        '<div itemscope itemtype="https://schema.org/Dentist"><span itemprop="name">Smile</span></div>',
      ).status,
    ).toBe("passed");
  });

  it("flags details with no address", () => {
    expect(run(ld({ "@type": "Plumber", name: "Joe’s" }))).toMatchObject({
      status: "warning",
      title: "Business details for Google are incomplete",
      fix: "Add your business address to the business details.",
    });
  });

  it("doesn't count a plain Organization or WebSite", () => {
    expect(
      run(ld({ "@type": "Organization", name: "Joe’s", address })),
    ).toMatchObject({
      title: "No business details for Google on this page",
    });
  });

  it("says broken JSON is broken, not missing", () => {
    expect(run(ld('{"@type":"Plumber","name":"Joe’s",}'))).toMatchObject({
      title: "Business details for Google are broken",
      details:
        "1 structured-data block has broken JSON, so Google can’t read it.",
    });
  });
});
