import path from "node:path";
import { describe, expect, it } from "vitest";
import { absUrl } from "@/lib/feed";
import { markdownTwin, TWIN_COLLECTIONS, twinSlugs } from "@/lib/markdown-twin";
import { getNews } from "@/lib/news";
import { loadProductCaseStudies } from "@/lib/product-case-studies";

describe("markdownTwin", () => {
  it("has a twin for every published page, titled and canonicalised to its HTML page", () => {
    for (const collection of TWIN_COLLECTIONS) {
      const slugs = twinSlugs(collection);
      expect(slugs.length, collection).toBeGreaterThan(0);
      for (const slug of slugs) {
        const twin = markdownTwin(collection, slug);
        expect(twin, `${collection}/${slug}`).toMatch(/^# .+\n\n> .+/);
        expect(twin).toContain(`- Canonical page: ${absUrl(`/${collection}/${slug}`)}\n`);
      }
    }
  });

  it("appends each news story's FAQ and numbered sources, which live in front matter rather than the body", () => {
    const story = getNews().find((item) => item.faq.length && item.sources.length);
    expect(story).toBeDefined();
    const twin = markdownTwin("news", story?.slug ?? "") ?? "";
    expect(twin).toContain(`### ${story?.faq[0].q}\n\n${story?.faq[0].a}\n`);
    expect(twin).toContain(`1. [${story?.sources[0].title}](${story?.sources[0].url})`);
  });

  it("returns null for slugs the loaders do not publish", () => {
    const unpublished = loadProductCaseStudies(path.join(process.cwd(), "content", "case-studies")).filter((record) => !record.published);
    expect(unpublished.length).toBeGreaterThan(0);
    for (const record of unpublished) expect(markdownTwin("case-studies", record.slug)).toBeNull();
    expect(markdownTwin("news", "_template")).toBeNull();
    expect(markdownTwin("blog", "no-such-post")).toBeNull();
  });
});
