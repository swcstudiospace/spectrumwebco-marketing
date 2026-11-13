import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { products, services, site, tools } from "@/lib/content";
import { absUrl, latest } from "@/lib/feed";
import { getGuides } from "@/lib/guides";
import { pageSlice } from "@/lib/listing-pages";
import { must } from "@/lib/must";
import { getNewsWithMedia } from "@/lib/news";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { xImage } from "@/lib/x-post";

type Entry = {
  path: string;
  modified: string;
  images?: string[];
};

const xml = (url: string) => url.replace(/&/g, "&amp;");

// Pages 2..N of a listing at /<base>/page/<n>; page 1 is the index path itself, already listed above.
const pagedListing = <T,>(base: string, items: readonly T[], modified: string): Entry[] =>
  Array.from({ length: pageSlice(items, 1).pages - 1 }, (_, k): Entry => ({ path: `${base}/page/${k + 2}`, modified }));

// Google ignores changefreq and priority, so entries carry only the loc and an honest lastmod.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = getPosts();
  const stories = await getNewsWithMedia();
  const guides = getGuides();
  const studies = getProductCaseStudies();
  const newsModified = latest(stories.map((s) => s.item.modified)) ?? site.updated;
  const blogModified = latest(posts.map((i) => i.modified)) ?? site.updated;
  const guidesModified = latest(guides.map((i) => i.modified)) ?? site.updated;
  const studiesModified = latest(studies.map((i) => i.modified)) ?? site.updated;
  const pages: Entry[] = [
    { path: "/", modified: site.updated },
    { path: "/services", modified: site.updated },
    { path: "/products", modified: site.updated },
    { path: "/tools", modified: site.updated },
    { path: "/docs", modified: site.updated },
    { path: "/about", modified: site.updated },
    { path: "/blog", modified: blogModified },
    ...pagedListing("/blog", posts.slice(1), blogModified),
    { path: "/news", modified: newsModified },
    ...pagedListing("/news", stories.slice(1), newsModified),
    { path: "/guides", modified: guidesModified },
    ...pagedListing("/guides", guides.slice(1), guidesModified),
    { path: "/case-studies", modified: studiesModified },
    ...pagedListing("/case-studies", studies, studiesModified),
    ...studies.map((c): Entry => ({ path: `/case-studies/${c.slug}`, modified: c.modified })),
    { path: "/book", modified: site.updated },
    { path: "/newsletter", modified: site.updated },
    { path: "/contact", modified: site.updated },
    { path: "/privacy", modified: site.updated },
    { path: "/terms", modified: site.updated },
    ...services.items.map((s): Entry => ({ path: `/services/${s.id}`, modified: site.updated })),
    ...products.items.map((p): Entry => ({ path: `/products/${p.slug}`, modified: site.updated })),
    ...tools.items.map((t): Entry => ({ path: `/tools/${t.slug}`, modified: site.updated })),
    ...posts.map((p): Entry => ({ path: `/blog/${p.slug}`, modified: p.modified })),
    ...stories.map(({ item, media }): Entry => {
      const hero = must(media, `news media for ${item.slug}`).hero;
      return {
        path: `/news/${item.slug}`,
        modified: item.modified,
        images: hero ? [xml(hero.src.startsWith("/") ? absUrl(hero.src) : xImage(hero.src, "large", "jpg"))] : undefined,
      };
    }),
    ...guides.map((g): Entry => ({ path: `/guides/${g.slug}`, modified: g.modified })),
  ];
  // The Ming Chen knowledge base under /ming/ is for the Tavus crawler only and is never listed.
  return pages
    .filter(({ path }) => !path.startsWith("/ming/"))
    .map(({ path, modified, images }) => ({
      url: absUrl(path),
      lastModified: new Date(modified),
      ...(images ? { images } : {}),
    }));
}
