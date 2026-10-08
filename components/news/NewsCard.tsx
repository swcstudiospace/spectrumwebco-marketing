import Link from "next/link";
import { NewsPhoto, PlayBadge } from "@/components/news/NewsPhoto";
import { formatDate } from "@/lib/blog";
import { news } from "@/lib/content";
import type { NewsImage, NewsItem } from "@/lib/news";

type NewsCardProps = {
  item: NewsItem;
  image: NewsImage | null;
  lead?: boolean;
};

export function NewsCard({ item, image, lead }: NewsCardProps) {
  return (
    <Link href={`/news/${item.slug}`} className={lead ? "news-card news-card--lead" : "news-card"} data-reveal>
      <span className="news-card__media">
        {image ? (
          <NewsPhoto image={{ ...image, alt: "" }} sizes={lead ? "(max-width: 1199px) 100vw, 560px" : "(max-width: 1199px) 34vw, 190px"} />
        ) : (
          <span className="news-card__blank" aria-hidden="true">
            <span>{item.category}</span>
          </span>
        )}
        {image?.video ? <PlayBadge /> : null}
      </span>
      <span className="news-card__body">
        <span className="news-card__meta">
          <span className="news-chip">{item.category}</span>
          <time dateTime={item.published}>{formatDate(item.date)}</time>
        </span>
        <span className="news-card__title">{item.title}</span>
        {lead && item.summary ? <span className="news-card__summary">{item.summary}</span> : null}
        <span className="product-card__more">
          {news.read}
          <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
            <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    </Link>
  );
}
