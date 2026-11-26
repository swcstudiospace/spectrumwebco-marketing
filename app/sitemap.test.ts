import { describe, expect, it, vi } from "vitest";
import type * as XPost from "@/lib/x-post";
import type * as Blog from "@/lib/blog";
import { must } from "@/lib/must";

// Hero lookups would otherwise reach the X API; the sitemap only needs the stories themselves.
vi.mock("@/lib/x-post", async (importOriginal) => ({ ...(await importOriginal<typeof XPost>()), getXPost: async () => null }));

// Ten posts sit exactly on the paging boundary: 10 items at PAGE_SIZE 9 is 2 pages, so /blog/page/2 must exist.
vi.mock("@/lib/blog", async (importOriginal) => {
  const actual = await importOriginal<typeof Blog>();
  return {
    ...actual,
    getPosts: () =>
      Array.from({ length: 10 }, (_, i) => ({
        slug: `post-${i}`,
        title: `Post ${i}`,
        description: "",
        seoTitle: "",
        seoDescription: "",
        date: "2026-01-01",
        published: "2026-01-01",
        modified: "2026-01-01",
        author: "",
        tags: [] as string[],
        minutes: 1,
        words: 1,
        intro: "",
        sections: [] as { id: string; title: string; html: string }[],
        faq: [] as { q: string; a: string }[],
      })),
  };
});

import { getPosts } from "@/lib/blog";
import { tools } from "@/lib/content";
import { absUrl, latest } from "@/lib/feed";
import { getNews } from "@/lib/news";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import robots from "./robots";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it("lists every published article exactly once with lastmod equal to its modified date", async () => {
    const entries = await sitemap();
    const expected = [
      ...getNews().map((n) => [`/news/${n.slug}`, n.modified] as const),
      ...getPosts().map((p) => [`/blog/${p.slug}`, p.modified] as const),
      ...getProductCaseStudies().map((c) => [`/case-studies/${c.slug}`, c.modified] as const),
    ];
    expect(expected.length).toBeGreaterThan(0);
    for (const [path, modified] of expected) {
      const matches = entries.filter((entry) => entry.url === absUrl(path));
      expect(matches, path).toHaveLength(1);
      expect(must(matches[0], "sitemap entry").lastModified, path).toEqual(new Date(modified));
    }
  });

  it("dates each index by its newest entry", async () => {
    const entries = await sitemap();
    const lastmod = (path: string) => entries.find((entry) => entry.url === absUrl(path))?.lastModified;
    expect(lastmod("/case-studies")).toEqual(new Date(latest(getProductCaseStudies().map((c) => c.modified)) ?? ""));
    expect(lastmod("/news")).toEqual(new Date(latest(getNews().map((n) => n.modified)) ?? ""));
    expect(lastmod("/blog")).toEqual(new Date(latest(getPosts().map((p) => p.modified)) ?? ""));
  });

  it("has no duplicate URLs, never lists /ming/, and drops the fields Google ignores", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(new Set(urls).size).toBe(urls.length);
    expect(urls.filter((url) => new URL(url).pathname.startsWith("/ming/"))).toEqual([]);
    for (const entry of entries) {
      expect(entry).not.toHaveProperty("changeFrequency");
      expect(entry).not.toHaveProperty("priority");
    }
  });

  it("lists page 2 for a 10-item collection, the n ≡ 1 (mod 9) boundary (WR-01)", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    expect(getPosts()).toHaveLength(10);
    expect(urls).toContain(absUrl("/blog/page/2"));
    expect(urls).not.toContain(absUrl("/blog/page/3"));
  });

  it("lists every tool page exactly once, so a missing tool entry is omitted explicitly (EC-44/REG-43)", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);
    for (const tool of tools.items) {
      expect(urls.filter((url) => url === absUrl(`/tools/${tool.slug}`)), tool.slug).toHaveLength(1);
    }
    expect(urls).toContain(absUrl("/tools/realm"));
    const toolPaths = urls.filter((url) => new URL(url).pathname.startsWith("/tools/") && new URL(url).pathname !== "/tools");
    expect(toolPaths.sort()).toEqual(tools.items.map((tool) => absUrl(`/tools/${tool.slug}`)).sort());
  });
});

describe("robots", () => {
  it("declares both sitemaps", () => {
    expect(robots().sitemap).toEqual([absUrl("/sitemap.xml"), absUrl("/news-sitemap.xml")]);
  });
});
