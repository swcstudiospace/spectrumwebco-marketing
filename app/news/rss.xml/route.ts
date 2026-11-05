import { news, site } from "@/lib/content";
import { absUrl, escapeXml, latest, rssResponse, type RssItem } from "@/lib/feed";
import { getNewsWithMedia } from "@/lib/news";
import { xImage } from "@/lib/x-post";
import { must } from "@/lib/must";

export const dynamic = "force-static";
export const revalidate = 900;

// News stays summary-only: 39 stories at full length would make the feed several times larger than every
// other feed combined, and the full answers (FAQ, sources) are served from /llms-full.txt.
export async function GET() {
  const stories = await getNewsWithMedia();
  const items = stories.map(({ item, media: storyMedia }): RssItem => {
    const media = must(storyMedia, "news media");
    const photo = media.hero ? (media.hero.src.startsWith("/") ? absUrl(media.hero.src) : xImage(media.hero.src, "medium", "jpg")) : absUrl(`/news/${item.slug}/opengraph-image`);
    const size = media.hero ? ` width="${media.hero.width}" height="${media.hero.height}"` : ' width="1200" height="630"';
    const image = `<media:content url="${escapeXml(photo)}" medium="image"${size}><media:title>${escapeXml(media.hero?.alt ?? item.title)}</media:title></media:content>`;
    return {
      title: item.title,
      path: `/news/${item.slug}`,
      published: item.published,
      description: item.summary,
      creator: item.author,
      categories: [item.category, ...item.tags],
      extra: `${image}${item.x ? `<comments>${escapeXml(item.x)}</comments>` : ""}`,
    };
  });
  const title = `${site.brand} — ${news.eyebrow}`;
  return rssResponse(
    {
      title,
      path: "/news",
      selfPath: "/news/rss.xml",
      description: news.intro,
      lastBuild: latest(stories.map(({ item }) => item.modified)),
      extra: `<image><url>${absUrl("/logo-512.png")}</url><title>${escapeXml(title)}</title><link>${absUrl("/news")}</link></image>`,
      namespaces: { media: "http://search.yahoo.com/mrss/" },
    },
    items,
  );
}
