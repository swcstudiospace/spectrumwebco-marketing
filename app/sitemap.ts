import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { products, services, site, tools } from "@/lib/content";
import { getGuides } from "@/lib/guides";
import { getNewsWithMedia } from "@/lib/news";
import { getProductCaseStudies } from "@/lib/product-case-studies";
import { xImage } from "@/lib/x-post";

type Entry = {
  path: string;
  modified: string;
  changeFrequency: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
  images?: string[];
};

const abs = (path: string) => new URL(path, site.url).toString();

const xml = (url: string) => url.replace(/&/g, "&amp;");

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = getPosts();
  const stories = await getNewsWithMedia();
  const newsModified = stories.map((s) => s.item.modified).sort().pop() ?? site.updated;
  const guides = getGuides();
  const blogModified = posts.map((i) => i.modified).sort().pop() ?? site.updated;
  const guidesModified = guides.map((i) => i.modified).sort().pop() ?? site.updated;
  const pages: Entry[] = [
    { path: "/", modified: site.updated, changeFrequency: "weekly", priority: 1 },
    { path: "/services", modified: site.updated, changeFrequency: "weekly", priority: 0.9 },
    { path: "/products", modified: site.updated, changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools", modified: site.updated, changeFrequency: "weekly", priority: 0.9 },
    { path: "/docs", modified: site.updated, changeFrequency: "weekly", priority: 0.8 },
    { path: "/about", modified: site.updated, changeFrequency: "monthly", priority: 0.6 },
    { path: "/blog", modified: blogModified, changeFrequency: "weekly", priority: 0.9 },
    { path: "/news", modified: newsModified, changeFrequency: "daily", priority: 0.9 },
    { path: "/guides", modified: guidesModified, changeFrequency: "weekly", priority: 0.9 },
    { path: "/case-studies", modified: site.updated, changeFrequency: "monthly", priority: 0.7 },
    ...getProductCaseStudies().map(
      (c): Entry => ({ path: `/case-studies/${c.slug}`, modified: c.modified, changeFrequency: "monthly", priority: 0.7 }),
    ),
    { path: "/book", modified: site.updated, changeFrequency: "monthly", priority: 0.6 },
    { path: "/newsletter", modified: site.updated, changeFrequency: "monthly", priority: 0.5 },
    { path: "/contact", modified: site.updated, changeFrequency: "monthly", priority: 0.6 },
    { path: "/privacy", modified: site.updated, changeFrequency: "yearly", priority: 0.3 },
    { path: "/terms", modified: site.updated, changeFrequency: "yearly", priority: 0.3 },
    ...services.items.map(
      (s): Entry => ({ path: `/services/${s.id}`, modified: site.updated, changeFrequency: "monthly", priority: 0.8 }),
    ),
    ...products.items.map(
      (p): Entry => ({ path: `/products/${p.slug}`, modified: site.updated, changeFrequency: "monthly", priority: 0.8 }),
    ),
    ...tools.items.map(
      (t): Entry => ({ path: `/tools/${t.slug}`, modified: site.updated, changeFrequency: "monthly", priority: 0.8 }),
    ),
    ...posts.map((p): Entry => ({ path: `/blog/${p.slug}`, modified: p.modified, changeFrequency: "monthly", priority: 0.7 })),
    ...stories.map(
      ({ item, media }): Entry => ({
        path: `/news/${item.slug}`,
        modified: item.modified,
        changeFrequency: "weekly",
        priority: 0.7,
        images: media.hero ? [xml(media.hero.src.startsWith("/") ? abs(media.hero.src) : xImage(media.hero.src, "large", "jpg"))] : undefined,
      }),
    ),
    ...guides.map(
      (g): Entry => ({ path: `/guides/${g.slug}`, modified: g.modified, changeFrequency: "monthly", priority: 0.7 }),
    ),
  ];
  // The Ming Chen knowledge base under /ming/ is for the Tavus crawler only and is never listed.
  return pages
    .filter(({ path }) => !path.startsWith("/ming/"))
    .map(({ path, modified, changeFrequency, priority, images }) => ({
      url: abs(path),
      lastModified: new Date(modified),
      changeFrequency,
      priority,
      ...(images ? { images } : {}),
    }));
}
