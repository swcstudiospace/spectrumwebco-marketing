import { getPosts } from "@/lib/blog";
import { blog, site } from "@/lib/content";

export const dynamic = "force-static";

const escape = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");

export function GET() {
  const home = new URL("/blog", site.url).toString();
  const items = getPosts()
    .map((post) => {
      const link = new URL(`/blog/${post.slug}`, site.url).toString();
      const categories = post.tags.map((tag) => `<category>${escape(tag)}</category>`).join("");
      return `<item><title>${escape(post.title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(post.published).toUTCString()}</pubDate><description>${escape(post.description)}</description>${categories}</item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escape(`${site.brand} — ${blog.eyebrow}`)}</title><link>${home}</link><description>${escape(blog.intro)}</description><language>en-au</language><atom:link href="${new URL("/blog/rss.xml", site.url).toString()}" rel="self" type="application/rss+xml"/>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
