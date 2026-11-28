import { describe, expect, it } from "vitest";
import { getProductCaseStudies, parseProductCaseStudy, type CaseStudyRecord } from "@/lib/product-case-studies";
import { caseStudySchema, caseStudiesIndexSchema } from "@/lib/schema";

const minimalBody = `
## First section

One.

## Second section

Two.
`;

const front = `---
title: Test product use case
product: Test
summary: Summary text for the study.
problem: A problem statement.
seoTitle: Test SEO title
seoDescription: A test use case describing how the product runs, what it solves, and where it stops, in a form search and answer engines can cite.
modified: 2026-10-20
tags:
  - test
sources:
  - title: README
    path: README.md
faq:
  - q: Question?
    a: Answer.
published: true
---
`;

const PUBLISHED_SLUGS = ["autonogrammer", "faceless-desk", "hypergrok-trading-desk", "ompos", "programming-desk", "pumpgrok", "purple-team"];

describe("case study JSON-LD", () => {
  it("includes Article, FAQ, speakable, and PDF encoding", () => {
    const study = parseProductCaseStudy("test-product", front + minimalBody);
    const graph = caseStudySchema(study) as { "@graph": Record<string, unknown>[] };
    const types = graph["@graph"].map((node) => node["@type"]);
    expect(types).toContain("Article");
    expect(types).toContain("FAQPage");
    const article = graph["@graph"].find((n) => n["@type"] === "Article") as Record<string, unknown>;
    expect(article?.speakable).toEqual({ "@type": "SpeakableSpecification", cssSelector: [".hero__title", ".lede--wide"] });
    const encoding = article?.encoding as Record<string, string>;
    expect(encoding?.encodingFormat).toBe("application/pdf");
    expect(String(encoding?.contentUrl)).toContain("/api/case-studies/test-product/pdf");
  });

  it("emits datePublished from published_on and omits it when the study has none", () => {
    const dated = parseProductCaseStudy("test-product", front.replace("modified: 2026-10-20\n", "modified: 2026-10-20\npublished_on: 2026-10-19\n") + minimalBody);
    const undated = parseProductCaseStudy("test-product", front + minimalBody);
    const articleOf = (study: CaseStudyRecord) => {
      const graph = caseStudySchema(study) as { "@graph": Record<string, unknown>[] };
      return graph["@graph"].find((n) => n["@type"] === "Article") as Record<string, unknown>;
    };

    expect(dated.publishedOn).toBe("2026-10-19");
    expect(articleOf(dated).datePublished).toBe("2026-10-19T00:00:00Z");
    expect(articleOf(dated).dateModified).toBe("2026-10-20T00:00:00Z");
    expect(undated.publishedOn).toBeUndefined();
    expect(articleOf(undated)).not.toHaveProperty("datePublished");
  });

  it("cites only the sources that have a public url", () => {
    const sources = "sources:\n  - title: Public README\n    path: README.md\n    url: https://github.com/example/product/blob/main/README.md\n  - title: Private file\n    path: internal/NOTES.md\n";
    const mixed = parseProductCaseStudy("test-product", (front + minimalBody).replace("sources:\n  - title: README\n    path: README.md\n", sources));
    const privateOnly = parseProductCaseStudy("test-product", front + minimalBody);
    const articleOf = (study: CaseStudyRecord) => {
      const graph = caseStudySchema(study) as { "@graph": Record<string, unknown>[] };
      return graph["@graph"].find((n) => n["@type"] === "Article") as Record<string, unknown>;
    };

    expect(articleOf(mixed).citation).toEqual([{ "@type": "CreativeWork", name: "Public README", url: "https://github.com/example/product/blob/main/README.md" }]);
    expect(articleOf(privateOnly)).not.toHaveProperty("citation");
  });

  it("builds ItemList for the index", () => {
    const study = parseProductCaseStudy("test-product", front + minimalBody);
    const graph = caseStudiesIndexSchema([study]) as { "@graph": Record<string, unknown>[] };
    const page = graph["@graph"].find((n) => n["@type"] === "CollectionPage") as Record<string, unknown>;
    const main = page?.mainEntity as Record<string, unknown>;
    expect(main?.["@type"]).toBe("ItemList");
    expect(main?.itemListOrder).toBe("https://schema.org/ItemListOrderAscending");
    expect(main?.numberOfItems).toBe(1);
  });

  it("lists the published studies in the index with ascending positions", () => {
    const graph = caseStudiesIndexSchema(getProductCaseStudies()) as { "@graph": Record<string, unknown>[] };
    const page = graph["@graph"].find((n) => n["@type"] === "CollectionPage") as Record<string, unknown>;
    const main = page?.mainEntity as { numberOfItems: number; itemListElement: { position: number; url: string }[] };
    const slugs = main.itemListElement.map((item) => item.url.split("/").pop()).sort();
    expect(main.numberOfItems).toBe(PUBLISHED_SLUGS.length);
    expect(slugs).toEqual(PUBLISHED_SLUGS);
    expect(main.itemListElement.map((item) => item.position)).toEqual(PUBLISHED_SLUGS.map((_, n) => n + 1));
  });
});
