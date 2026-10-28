import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { assertWellFormedXml } from "@/lib/xml-check";

const published = "2026-10-20T09:00:00.000Z";

vi.mock("@/lib/news", () => ({
  getNewsWithMedia: async () => [{ item: { slug: "fish&chips's", title: "Fish", published }, media: { hero: null } }],
}));

import { GET } from "./route";

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(published).getTime() + 60_000);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("/news-sitemap.xml", () => {
  it("escapes a slug containing & and ' so the sitemap stays well-formed", async () => {
    const xml = await (await GET()).text();
    assertWellFormedXml(xml);
    expect(xml).toContain("<loc>https://www.spectrumweb.co/news/fish&amp;chips&apos;s</loc>");
  });
});
