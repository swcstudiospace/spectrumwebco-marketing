import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { QueryProvider } from "@/components/QueryProvider";

// lib/news resolves its content directory when it loads, so point it at the e2e fixtures first.
vi.hoisted(() => {
  process.env.NEWS_CONTENT_DIR = "e2e/fixtures/news";
});

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

import NewsPage from "@/app/news/page";
import { news } from "@/lib/content";

afterAll(() => {
  delete process.env.NEWS_CONTENT_DIR;
});

// Fixture dates: e2e-lead-story 2026-10-17 (lead, outside the grid), e2e-second-story 2026-09-30, e2e-filler-01..09 2026-08-01..09.
// The archive is 10 stories. PAGE_SIZE is 9, so page 1 holds the 9 newest archive stories and e2e-filler-01 is on page 2.
const PAGE_ONE_HREFS = [
  "/news/e2e-second-story",
  "/news/e2e-filler-09",
  "/news/e2e-filler-08",
  "/news/e2e-filler-07",
  "/news/e2e-filler-06",
  "/news/e2e-filler-05",
  "/news/e2e-filler-04",
  "/news/e2e-filler-03",
  "/news/e2e-filler-02",
];

function listingGrid(html: string): string {
  const start = html.indexOf('<ul class="listing-grid"');
  return start < 0 ? "" : html.slice(start, html.indexOf("</ul>", start));
}

describe("/news listing, page 1 of 2", () => {
  let html = "";

  beforeAll(async () => {
    html = renderToStaticMarkup(createElement(QueryProvider, null, await NewsPage()));
  });

  it("renders exactly one listing grid with nine story cards in fixture order", () => {
    expect(html.match(/<ul class="listing-grid"/g)).toHaveLength(1);
    const grid = listingGrid(html);
    expect(grid.match(/<li class="listing-grid__item listing-grid__card"/g)).toHaveLength(9);
    const hrefs = [...grid.matchAll(/href="([^"]*)"/g)].map(([, href]) => href);
    expect(Array.from(new Set(hrefs))).toEqual(PAGE_ONE_HREFS);
    expect(new Set(hrefs).size).toBe(9);
  });

  it("shows the Pagination nav with a link to page 2", () => {
    expect(html).toContain('aria-label="Pagination"');
    const pageTwo = /<a\b[^>]*aria-label="Page 2"[^>]*>/.exec(html)?.[0] ?? "";
    expect(/href="([^"]*)"/.exec(pageTwo)?.[1]).toBe("/news/page/2");
  });

  it("places the newest story in the top story chapter under its eyebrow", () => {
    const latest = /<section\b[^>]*data-scene="latest[^"]*"[^>]*>[\s\S]*?<\/section>/.exec(html)?.[0] ?? "";
    expect(latest).toContain('href="/news/e2e-lead-story"');
    expect(/<p class="eyebrow"[^>]*>([^<]*)<\/p>/.exec(latest)?.[1]).toBe(news.latest);
  });
});
