import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { products, services, site, tools } from "@/lib/content";
import { getGuides } from "@/lib/guides";

type Entry = {
  path: string;
  modified: string;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
};

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const guides = getGuides();
  const blogModified = posts.map((i) => i.modified).sort().pop() ?? site.updated;
  const guidesModified = guides.map((i) => i.modified).sort().pop() ?? site.updated;
  const pages: Entry[] = [
    { path: "/", modified: site.updated, changeFrequency: "weekly", priority: 1 },
    { path: "/services", modified: site.updated, changeFrequency: "weekly", priority: 0.9 },
    { path: "/products", modified: site.updated, changeFrequency: "weekly", priority: 0.9 },
    { path: "/tools", modified: site.updated, changeFrequency: "weekly", priority: 0.9 },
    { path: "/about", modified: site.updated, changeFrequency: "monthly", priority: 0.6 },
    { path: "/blog", modified: blogModified, changeFrequency: "weekly", priority: 0.9 },
    { path: "/guides", modified: guidesModified, changeFrequency: "weekly", priority: 0.9 },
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
    ...guides.map(
      (g): Entry => ({ path: `/guides/${g.slug}`, modified: g.modified, changeFrequency: "monthly", priority: 0.7 }),
    ),
  ];
  return pages.map(({ path, modified, changeFrequency, priority }) => ({
    url: new URL(path, site.url).toString(),
    lastModified: new Date(modified),
    changeFrequency,
    priority,
  }));
}
