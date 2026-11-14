import { beforeAll, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

import BlogPage from "@/app/blog/page";
import { getPosts } from "@/lib/blog";
import { blog } from "@/lib/content";
import { PAGE_SIZE, pageSlice } from "@/lib/listing-pages";
import { must } from "@/lib/must";

// The newest post takes the latest chapter; the rest form the archive grid, PAGE_SIZE per page.
// Expectations come from getPosts(), the same source the page reads, so the test holds as posts are added or removed.
function listingGrid(html: string): string {
  const start = html.indexOf('<ul class="listing-grid"');
  return start < 0 ? "" : html.slice(start, html.indexOf("</ul>", start));
}

describe("/blog listing, page 1", () => {
  const posts = getPosts();
  const newest = must(posts[0], "newest blog post");
  const archive = posts.slice(1);
  const shown = pageSlice(archive, 1).items;
  let html = "";

  beforeAll(() => {
    html = renderToStaticMarkup(BlogPage());
  });

  it("renders exactly one listing grid with the archive posts as cards", () => {
    expect(html.match(/<ul class="listing-grid"/g)).toHaveLength(1);
    const grid = listingGrid(html);
    expect(grid.match(/<li class="listing-grid__item listing-grid__card"/g)).toHaveLength(shown.length);
    const hrefs = [...grid.matchAll(/href="([^"]*)"/g)].map(([, href]) => href);
    expect(Array.from(new Set(hrefs)).sort()).toEqual(shown.map((post) => `/blog/${post.slug}`).sort());
    expect(new Set(hrefs).size).toBe(shown.length);
  });

  it("renders a pager and a link to page 2 only when the archive overflows one page", () => {
    if (archive.length > PAGE_SIZE) {
      expect(html).toContain('aria-label="Pagination"');
      expect(html).toContain('href="/blog/page/2"');
    } else {
      expect(html).not.toContain('aria-label="Pagination"');
      expect(html).not.toContain('href="/blog/page/2"');
    }
  });

  it("places the newest post in the latest chapter under its eyebrow", () => {
    const latestDate = posts.reduce((max, post) => (post.date > max ? post.date : max), newest.date);
    expect(newest.date).toBe(latestDate);
    const latest = /<section\b[^>]*data-scene="latest"[^>]*>[\s\S]*?<\/section>/.exec(html)?.[0] ?? "";
    expect(latest).toContain(`href="/blog/${newest.slug}"`);
    expect(/<p class="eyebrow"[^>]*>([^<]*)<\/p>/.exec(latest)?.[1]).toBe(blog.latest);
  });
});
