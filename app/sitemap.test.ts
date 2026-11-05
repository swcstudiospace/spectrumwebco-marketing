import { describe, expect, it, vi } from "vitest";
import type * as XPost from "@/lib/x-post";
import { must } from "@/lib/must";

// Hero lookups would otherwise reach the X API; the sitemap only needs the stories themselves.
vi.mock("@/lib/x-post", async (importOriginal) => ({ ...(await importOriginal<typeof XPost>()), getXPost: async () => null }));

import { getPosts } from "@/lib/blog";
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
});

describe("robots", () => {
  it("declares both sitemaps", () => {
    expect(robots().sitemap).toEqual([absUrl("/sitemap.xml"), absUrl("/news-sitemap.xml")]);
  });
});
