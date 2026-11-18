import { news } from "@/lib/content";
import { formatDate } from "@/lib/dates";
import { getNews, getNewsItem, getNewsMedia } from "@/lib/news";
import { OG_SIZE, OG_TYPE, ogImage, photoOgImage } from "@/lib/og";
import { xImage } from "@/lib/x-post";

export const alt = "A story from Spectrum Web Co News";
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 3600;

export function generateStaticParams() {
  return getNews().map((item) => ({ slug: item.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = getNewsItem(slug);
  if (!item) return ogImage({ eyebrow: "News", title: news.title, line: news.seo.description });
  const { hero } = await getNewsMedia(item);
  const photo = hero ? (hero.src.startsWith("/") ? hero.src : xImage(hero.src, "medium", "jpg")) : null;
  return photoOgImage({ eyebrow: `News · ${item.category}`, title: item.title, line: `${formatDate(item.date)} · spectrumweb.co/news`, photo });
}
