import { describe, expect, it, vi } from "vitest";
import type * as XPost from "@/lib/x-post";

vi.mock("@/lib/x-post", async (importOriginal) => ({ ...(await importOriginal<typeof XPost>()), getXPost: async () => null }));

import sitemap from "@/app/sitemap";
import { absUrl, latest } from "@/lib/feed";
import { getNews } from "@/lib/news";
import { assertWellFormedXml, xmlValues } from "@/lib/xml-check";
import { GET } from "./route";

describe("/news/rss.xml", () => {
  it("is well-formed with one item per published story, each linked in the sitemap", async () => {
    const xml = await (await GET()).text();
    assertWellFormedXml(xml);
    const stories = getNews();
    expect(xml.match(/<item>/g)).toHaveLength(stories.length);
    const sitemapUrls = new Set((await sitemap()).map((entry) => entry.url));
    const links = xmlValues(xml, "link").filter((link) => link.startsWith(absUrl("/news/")) && link !== absUrl("/news/rss.xml"));
    expect(links.sort()).toEqual(stories.map((s) => absUrl(`/news/${s.slug}`)).sort());
    for (const link of links) expect(sitemapUrls.has(link), link).toBe(true);
  });

  it("dates the feed by the most recently modified story, not the first item", async () => {
    const xml = await (await GET()).text();
    const newest = latest(getNews().map((s) => s.modified));
    expect(xmlValues(xml, "lastBuildDate")).toEqual([new Date(newest ?? "").toUTCString()]);
  });

  it("names a creator on every item and keeps the feed summary-only", async () => {
    const xml = await (await GET()).text();
    expect(xmlValues(xml, "dc:creator")).toHaveLength(getNews().length);
    expect(xml).not.toContain("content:encoded");
  });
});
