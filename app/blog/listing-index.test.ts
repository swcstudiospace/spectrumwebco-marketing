import { beforeAll, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

import BlogPage from "@/app/blog/page";
import { getPosts } from "@/lib/blog";
import { blog } from "@/lib/content";
import { must } from "@/lib/must";

// Real content/blog holds five posts. The newest takes the latest chapter, so four remain for the archive grid.
// Four fits one page (PAGE_SIZE is 9), so this route renders no pager and no /blog/page/2 link.
function listingGrid(html: string): string {
  const start = html.indexOf('<ul class="listing-grid"');
  return start < 0 ? "" : html.slice(start, html.indexOf("</ul>", start));
}

describe("/blog listing, page 1 of 1", () => {
  const posts = getPosts();
  let html = "";

  beforeAll(() => {
    html = renderToStaticMarkup(BlogPage());
  });

  it("renders exactly one listing grid with the four archive posts as cards", () => {
    expect(html.match(/<ul class="listing-grid"/g)).toHaveLength(1);
    const grid = listingGrid(html);
    expect(grid.match(/<li class="listing-grid__item listing-grid__card"/g)).toHaveLength(4);
    const hrefs = [...grid.matchAll(/href="([^"]*)"/g)].map(([, href]) => href);
    expect(Array.from(new Set(hrefs)).sort()).toEqual(posts.slice(1).map((post) => `/blog/${post.slug}`).sort());
    expect(new Set(hrefs).size).toBe(4);
  });

  it("renders no pager and no link to page 2 when the archive fits one page", () => {
    expect(html).not.toContain('aria-label="Pagination"');
    expect(html).not.toContain('href="/blog/page/2"');
  });

  it("places the newest post in the latest chapter under its eyebrow", () => {
    const newest = must(posts[0], "newest blog post");
    expect(newest.date).toBe("2026-10-08");
    const latest = /<section\b[^>]*data-scene="latest"[^>]*>[\s\S]*?<\/section>/.exec(html)?.[0] ?? "";
    expect(latest).toContain(`href="/blog/${newest.slug}"`);
    expect(/<p class="eyebrow"[^>]*>([^<]*)<\/p>/.exec(latest)?.[1]).toBe(blog.latest);
  });
});
