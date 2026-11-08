import { site } from "@/lib/content";
import { absUrl, escapeXml, xmlUrl } from "@/lib/feed";
import { must } from "@/lib/must";
import { getNewsWithMedia } from "@/lib/news";
import { xImage } from "@/lib/x-post";

export const dynamic = "force-static";
export const revalidate = 3600;

// Google News only reads stories published in the last 48 hours; older URLs belong in sitemap.xml.
const WINDOW_MS = 2 * 24 * 60 * 60 * 1000;

// A quiet news week yields an empty but well-formed <urlset>, which Search Console accepts.
export async function GET() {
  const cutoff = Date.now() - WINDOW_MS;
  const stories = (await getNewsWithMedia()).filter(({ item }) => new Date(item.published).getTime() >= cutoff);
  const urls = stories
    .map(({ item, media }) => {
      const { hero } = must(media, "news media");
      const image = hero
        ? `<image:image><image:loc>${escapeXml(hero.src.startsWith("/") ? absUrl(hero.src) : xImage(hero.src, "large", "jpg"))}</image:loc></image:image>`
        : "";
      return `<url><loc>${xmlUrl(`/news/${item.slug}`)}</loc><news:news><news:publication><news:name>${escapeXml(site.brand)}</news:name><news:language>en</news:language></news:publication><news:publication_date>${escapeXml(item.published)}</news:publication_date><news:title>${escapeXml(item.title)}</news:title></news:news>${image}</url>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
