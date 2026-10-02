import type { MetadataRoute } from "next";
import { getPosts } from "@/lib/blog";
import { products, services, site } from "@/lib/content";
import { getGuides } from "@/lib/guides";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getPosts();
  const guides = getGuides();
  const latest = (items: { modified: string }[]) => items.map((i) => i.modified).sort().pop() ?? site.updated;
  const pages: [string, string][] = [
    ["/", site.updated],
    ["/services", site.updated],
    ["/products", site.updated],
    ["/about", site.updated],
    ["/blog", latest(posts)],
    ["/guides", latest(guides)],
    ["/book", site.updated],
    ["/newsletter", site.updated],
    ["/contact", site.updated],
    ["/privacy", site.updated],
    ["/terms", site.updated],
    ...services.items.map((s): [string, string] => [`/services/${s.id}`, site.updated]),
    ...products.items.map((p): [string, string] => [`/products/${p.slug}`, site.updated]),
    ...posts.map((p): [string, string] => [`/blog/${p.slug}`, p.modified]),
    ...guides.map((g): [string, string] => [`/guides/${g.slug}`, g.modified]),
  ];
  return pages.map(([path, modified]) => ({
    url: new URL(path, site.url).toString(),
    lastModified: new Date(modified),
  }));
}
