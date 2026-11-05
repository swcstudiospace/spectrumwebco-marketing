import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as XPost from "@/lib/x-post";

vi.mock("@/lib/x-post", async (importOriginal) => ({ ...(await importOriginal<typeof XPost>()), getXPost: async () => null }));

import { absUrl } from "@/lib/feed";
import { must } from "@/lib/must";
import { getNews } from "@/lib/news";
import { assertWellFormedXml } from "@/lib/xml-check";
import { GET } from "./route";

const HOUR = 60 * 60 * 1000;
const newest = must(getNews()[0], "newest story");
const older = getNews().find((item) => item.published < newest.published);

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

async function sitemapAt(ms: number) {
  vi.setSystemTime(ms);
  return (await GET()).text();
}

const loc = (slug: string) => `<loc>${absUrl(`/news/${slug}`)}</loc>`;

describe("/news-sitemap.xml", () => {
  it("lists a story up to 48 hours after publication, with its title and publication date", async () => {
    const xml = await sitemapAt(new Date(newest.published).getTime() + 48 * HOUR);
    assertWellFormedXml(xml);
    expect(xml).toContain(loc(newest.slug));
    expect(xml).toContain(`<news:publication_date>${newest.published}</news:publication_date>`);
  });

  it("drops the story one millisecond past the window and stays a valid, empty urlset", async () => {
    const xml = await sitemapAt(new Date(newest.published).getTime() + 48 * HOUR + 1);
    assertWellFormedXml(xml);
    expect(xml).not.toContain("<url>");
    expect(xml).toContain("</urlset>");
  });

  it("keeps newer stories while an older one has aged out", async () => {
    expect(older).toBeDefined();
    const xml = await sitemapAt(new Date(older?.published ?? 0).getTime() + 48 * HOUR + 1);
    assertWellFormedXml(xml);
    expect(xml).toContain(loc(newest.slug));
    expect(xml).not.toContain(loc(older?.slug ?? ""));
  });
});
