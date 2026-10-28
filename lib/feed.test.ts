import { describe, expect, it } from "vitest";
import { absUrl, latest, rssResponse } from "@/lib/feed";
import { assertWellFormedXml, xmlValues } from "@/lib/xml-check";

const channel = { title: "T & Co", path: "/blog", selfPath: "/blog/rss.xml", description: "d", lastBuild: null };

describe("latest", () => {
  it("returns the greatest timestamp regardless of order, and null for none", () => {
    expect(latest(["2026-10-02T00:00:00.000Z", "2026-10-21T00:00:00.000Z", "2026-10-09T00:00:00.000Z"])).toBe("2026-10-21T00:00:00.000Z");
    expect(latest([])).toBeNull();
  });
});

describe("rssResponse", () => {
  const item = {
    title: "Fish & <chips>",
    path: "/blog/fish",
    published: "2026-10-21T01:00:00.000Z",
    description: "A \"quoted\" description",
    creator: "Ove Govender",
    categories: ["a&b"],
    html: '<p>Read <a href="/products/x">more</a> or <img src="/a.png"> or <a href="//cdn.example/x">cdn</a>. Odd ]]> text</p>',
  };

  it("emits well-formed XML for hostile titles and for body HTML containing a CDATA terminator", async () => {
    const xml = await rssResponse(channel, [item]).text();
    expect(() => assertWellFormedXml(xml)).not.toThrow();
    expect(xmlValues(xml, "title")).toContain("Fish & <chips>");
    expect(xml).toContain('<guid isPermaLink="true">https://www.spectrumweb.co/blog/fish</guid>');
  });

  it("makes site-relative links absolute but leaves protocol-relative ones alone", async () => {
    const xml = await rssResponse(channel, [item]).text();
    expect(xml).toContain(`href="${absUrl("/products/x")}"`);
    expect(xml).toContain(`src="${absUrl("/a.png")}"`);
    expect(xml).toContain('href="//cdn.example/x"');
  });

  it("absolutises single-quoted attributes and every srcset candidate, leaving protocol-relative and absolute ones alone", async () => {
    const html = `<p><a href='/products/x'>x</a><img src='/a.png' srcset="/a.png 1x, /b.png 2x,//cdn.example/c.png 3x, https://other.example/d.png 4x"><img data-src="/lazy.png"></p>`;
    const xml = await rssResponse(channel, [{ ...item, html }]).text();
    const origin = absUrl("/");
    expect(xml).toContain(`href='${origin}products/x'`);
    expect(xml).toContain(`src='${origin}a.png'`);
    expect(xml).toContain(`srcset="${origin}a.png 1x, ${origin}b.png 2x,//cdn.example/c.png 3x, https://other.example/d.png 4x"`);
    expect(xml).toContain('data-src="/lazy.png"');
  });

  it("escapes a slug containing & in link, guid and the channel links, keeping the document well-formed", async () => {
    const xml = await rssResponse({ ...channel, path: "/a&b", selfPath: "/a&b/rss.xml" }, [{ ...item, path: "/blog/fish&chips" }]).text();
    expect(() => assertWellFormedXml(xml)).not.toThrow();
    expect(xml).toContain('<guid isPermaLink="true">https://www.spectrumweb.co/blog/fish&amp;chips</guid>');
    expect(xml).toContain('<atom:link href="https://www.spectrumweb.co/a&amp;b/rss.xml"');
  });

  it("refuses an unparseable publication or build date rather than printing Invalid Date", () => {
    expect(() => rssResponse(channel, [{ ...item, published: "TBD" }])).toThrow('/blog/fish: "TBD" is not a valid date');
    expect(() => rssResponse({ ...channel, lastBuild: "soon" }, [])).toThrow('/blog: "soon" is not a valid date');
  });

  it("omits lastBuildDate and content:encoded when there is nothing to report", async () => {
    const xml = await rssResponse(channel, [{ ...item, html: undefined }]).text();
    expect(xml).not.toContain("lastBuildDate");
    expect(xml).not.toContain("content:encoded");
  });
});
