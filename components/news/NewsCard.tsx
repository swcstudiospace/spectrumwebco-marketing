import Link from "next/link";
import { NewsPhoto, PlayBadge } from "@/components/news/NewsPhoto";
import { formatDate } from "@/lib/blog";
import { news } from "@/lib/content";
import type { NewsImage, NewsItem } from "@/lib/news";

type NewsCardProps = {
  item: NewsItem;
  image: NewsImage | null;
  lead?: boolean;
  compact?: boolean;
};

function cardClass(lead: boolean | undefined, compact: boolean | undefined): string {
  if (lead) return "product-card post-card news-card news-card--lead";
  if (compact) return "product-card product-card--compact post-card news-card";
  return "product-card post-card news-card";
}

export function NewsCard({ item, image, lead, compact }: NewsCardProps) {
  return (
    <Link href={`/news/${item.slug}`} className={cardClass(lead, compact)} data-reveal>
      {compact && !lead ? null : (
        <span className="news-card__media">
          {image ? (
            <NewsPhoto image={{ ...image, alt: "" }} sizes={lead ? "(max-width: 1199px) 100vw, 560px" : "(max-width: 1199px) 100vw, 540px"} />
          ) : (
            <span className="news-card__blank" aria-hidden="true">
              <span>{item.category}</span>
            </span>
          )}
          {image?.video ? <PlayBadge /> : null}
        </span>
      )}
      <span className="product-card__meta">
        <span className="product-card__index">
          <span className="tag">{item.category}</span> <time dateTime={item.published}>{formatDate(item.date)}</time>
        </span>
      </span>
      <span className="product-card__name">{item.title}</span>
      {item.summary ? <span className="product-card__blurb">{item.summary}</span> : null}
      <span className="product-card__more">
        {news.read}
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}
