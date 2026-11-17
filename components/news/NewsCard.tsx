import Link from "next/link";
import { NewsCompactCard } from "@/components/news/NewsCompactCard";
import { NewsPhoto, PlayBadge } from "@/components/news/NewsPhoto";
import { news } from "@/lib/content";
import { formatDate } from "@/lib/dates";
import { feedStory, type NewsImage, type NewsItem } from "@/lib/news";
import "@/app/content-card.css";

type NewsCardProps = {
  item: NewsItem;
  image: NewsImage | null;
  lead?: boolean;
  // The compact content card of the listing windows and related lists.
  compact?: boolean;
};

const arrow = (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function NewsCard({ item, image, lead, compact }: NewsCardProps) {
  if (compact && !lead) return <NewsCompactCard story={feedStory(item, image)} cta={news.read} />;

  const date = <time dateTime={item.published}>{formatDate(item.date)}</time>;

  return (
    <Link href={`/news/${item.slug}`} className={lead ? "product-card post-card news-card news-card--lead" : "product-card post-card news-card"} data-reveal>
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
      <span className="product-card__meta">
        <span className="product-card__index">
          <span className="tag">{item.category}</span> {date}
        </span>
      </span>
      <span className="product-card__name">{item.title}</span>
      {item.summary ? <span className="product-card__blurb">{item.summary}</span> : null}
      <span className="product-card__more">
        {news.read}
        {arrow}
      </span>
    </Link>
  );
}
