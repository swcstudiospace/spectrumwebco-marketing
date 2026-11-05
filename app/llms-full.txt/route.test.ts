import { describe, expect, it } from "vitest";
import { getPosts } from "@/lib/blog";
import { home, news, products, services, tools } from "@/lib/content";
import { must } from "@/lib/must";
import { getNews } from "@/lib/news";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { repoForTool, repoUrl } from "@/lib/repos";
import { GET } from "./route";

describe("/llms-full.txt", () => {
  it("carries every FAQ answer on the site, news included", async () => {
    const text = await GET().text();
    const faqs = [
      ...home.faq.items,
      ...news.faq.items,
      ...[...services.items, ...products.items, ...tools.items].flatMap((x) => x.faq),
      ...getPosts().flatMap((post) => post.faq),
      ...getProductCaseStudies().flatMap((study) => study.faq),
      ...getNews().flatMap((item) => item.faq),
    ];
    expect(getNews().some((item) => item.faq.length)).toBe(true);
    for (const { q, a } of faqs) {
      expect(text, q).toContain(`#### ${q}\n\n${a}\n`);
    }
  });

  it("prints each case study FAQ question once", async () => {
    const text = await GET().text();
    for (const study of getProductCaseStudies()) {
      const start = text.indexOf(`### [${study.title}](`);
      expect(start, study.slug).toBeGreaterThanOrEqual(0);
      const block = must(text.slice(start).split(/\n### \[|\n## /)[0], "study block");
      for (const { q } of study.faq) expect(block.split(`\n#### ${q}\n`), `${study.slug}: ${q}`).toHaveLength(2);
    }
  });

  it("gives each news story its summary and a numbered source list", async () => {
    const text = await GET().text();
    for (const item of getNews()) {
      expect(text, item.slug).toContain(item.summary);
      item.sources.forEach((source, n) => expect(text, source.url).toContain(`${n + 1}. [${source.title}](${source.url})`));
    }
  });

  it("links each case study source that has a public url", async () => {
    const text = await GET().text();
    const sources = getProductCaseStudies().flatMap((study) => study.sources);
    expect(sources.some((source) => source.url)).toBe(true);
    for (const source of sources) {
      expect(text, source.path).toContain(source.url ? `[${source.title}](${source.url}) (${source.path})` : `${source.title} (${source.path})`);
    }
  });

  it("links every public repository from the registry", async () => {
    const text = await GET().text();
    const urls = tools.items.flatMap((t) => {
      const repo = repoForTool(t.slug);
      const url = repo ? repoUrl(repo) : null;
      return url ? [url] : [];
    });
    expect(urls.length).toBeGreaterThan(0);
    for (const url of urls) expect(text).toContain(`Repository: ${url}`);
  });
});
