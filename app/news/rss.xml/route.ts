import { news, site } from "@/lib/content";
import { getNewsWithMedia } from "@/lib/news";
import { xImage } from "@/lib/x-post";

export const dynamic = "force-static";
export const revalidate = 900;

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

const abs = (path: string) => new URL(path, site.url).toString();

export async function GET() {
  const stories = await getNewsWithMedia();
  const items = stories
    .map(({ item, media }) => {
      const link = abs(`/news/${item.slug}`);
      const categories = [item.category, ...item.tags].map((tag) => `<category>${escape(tag)}</category>`).join("");
      const photo = media.hero ? (media.hero.src.startsWith("/") ? abs(media.hero.src) : xImage(media.hero.src, "medium", "jpg")) : abs(`/news/${item.slug}/opengraph-image`);
      const image = `<media:content url="${escape(photo)}" medium="image"${media.hero ? ` width="${media.hero.width}" height="${media.hero.height}"` : ' width="1200" height="630"'}><media:title>${escape(media.hero?.alt ?? item.title)}</media:title></media:content>`;
      return `<item><title>${escape(item.title)}</title><link>${link}</link><guid isPermaLink="true">${link}</guid><pubDate>${new Date(item.published).toUTCString()}</pubDate><description>${escape(item.summary)}</description>${categories}${image}${item.x ? `<comments>${escape(item.x)}</comments>` : ""}</item>`;
    })
    .join("");
  const updated = stories[0] ? `<lastBuildDate>${new Date(stories[0].item.modified).toUTCString()}</lastBuildDate>` : "";
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><channel><title>${escape(`${site.brand} — ${news.eyebrow}`)}</title><link>${abs("/news")}</link><description>${escape(news.intro)}</description><language>en-au</language>${updated}<image><url>${abs("/logo-512.png")}</url><title>${escape(`${site.brand} — ${news.eyebrow}`)}</title><link>${abs("/news")}</link></image><atom:link href="${abs("/news/rss.xml")}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
