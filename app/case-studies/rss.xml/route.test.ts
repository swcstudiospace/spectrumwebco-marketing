import { describe, expect, it } from "vitest";
import { absUrl, latest } from "@/lib/feed";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { assertWellFormedXml, xmlValues } from "@/lib/xml-check";
import { GET } from "./route";

describe("/case-studies/rss.xml", () => {
  it("is well-formed with one permalink item per published study and no unpublished one", async () => {
    const xml = await GET().text();
    assertWellFormedXml(xml);
    const studies = getProductCaseStudies();
    expect(studies.length).toBeGreaterThan(0);
    expect(xml.match(/<item>/g)).toHaveLength(studies.length);
    for (const study of studies) {
      expect(xml).toContain(`<guid isPermaLink="true">${absUrl(`/case-studies/${study.slug}`)}</guid>`);
    }
    expect(xml).toContain(`<atom:link href="${absUrl("/case-studies/rss.xml")}" rel="self"`);
  });

  it("dates items by first publication and the channel by the newest edit", async () => {
    const xml = await GET().text();
    const studies = getProductCaseStudies();
    expect(xmlValues(xml, "pubDate")).toEqual(studies.map((s) => new Date(s.publishedOn ?? s.modified).toUTCString()));
    expect(xmlValues(xml, "lastBuildDate")).toEqual([new Date(latest(studies.map((s) => s.modified)) ?? "").toUTCString()]);
  });
});
