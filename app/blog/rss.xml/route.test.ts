import { describe, expect, it } from "vitest";
import { getPosts } from "@/lib/blog";
import { absUrl, escapeXml, latest } from "@/lib/feed";
import { assertWellFormedXml, xmlValues } from "@/lib/xml-check";
import { GET } from "./route";

describe("/blog/rss.xml", () => {
  it("is well-formed with one permalink item per post and the full text of each", async () => {
    const xml = await GET().text();
    assertWellFormedXml(xml);
    const posts = getPosts();
    expect(xml.match(/<item>/g)).toHaveLength(posts.length);
    expect(xml.match(/<content:encoded>/g)).toHaveLength(posts.length);
    for (const post of posts) {
      expect(xml).toContain(`<guid isPermaLink="true">${absUrl(`/blog/${post.slug}`)}</guid>`);
    }
    expect(xml).not.toMatch(/(?:href|src)="\/(?!\/)/);
  });

  it("carries each post's FAQ answers", async () => {
    const xml = await GET().text();
    const posts = getPosts().filter((post) => post.faq.length);
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      const item = xml.split("<item>").find((chunk) => chunk.includes(`/blog/${post.slug}</guid>`)) ?? "";
      for (const { q, a } of post.faq) {
        expect(item, q).toContain(`<h3>${escapeXml(q)}</h3><p>${escapeXml(a)}</p>`);
      }
    }
  });

  it("carries lastBuildDate from the newest modification and a creator per post", async () => {
    const xml = await GET().text();
    const newest = latest(getPosts().map((p) => p.modified));
    expect(xmlValues(xml, "lastBuildDate")).toEqual([new Date(newest ?? "").toUTCString()]);
    expect(xmlValues(xml, "dc:creator")).toHaveLength(getPosts().length);
  });
});
