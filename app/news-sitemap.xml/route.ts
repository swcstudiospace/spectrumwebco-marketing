import { site } from "@/lib/content";
import { getNewsWithMedia } from "@/lib/news";
import { xImage } from "@/lib/x-post";

export const dynamic = "force-static";
export const revalidate = 3600;

const WINDOW_MS = 2 * 24 * 60 * 60 * 1000;

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const abs = (path: string) => new URL(path, site.url).toString();

export async function GET() {
  const cutoff = Date.now() - WINDOW_MS;
  const stories = (await getNewsWithMedia()).filter(({ item }) => new Date(item.published).getTime() >= cutoff);
  const urls = stories
    .map(({ item, media }) => {
      const image = media.hero
        ? `<image:image><image:loc>${escape(media.hero.src.startsWith("/") ? abs(media.hero.src) : xImage(media.hero.src, "large", "jpg"))}</image:loc></image:image>`
        : "";
      return `<url><loc>${abs(`/news/${item.slug}`)}</loc><news:news><news:publication><news:name>${escape(site.brand)}</news:name><news:language>en</news:language></news:publication><news:publication_date>${item.published}</news:publication_date><news:title>${escape(item.title)}</news:title></news:news>${image}</url>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
