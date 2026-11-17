import { ContentCard } from "@/components/ContentCard";
import { NewsPhoto, PlayBadge } from "@/components/news/NewsPhoto";
import { formatDate } from "@/lib/dates";
import type { FeedStory } from "@/lib/news-filter";
import "@/app/content-card.css";

type NewsCompactCardProps = {
  story: FeedStory;
  /** The card's call to action, news.read. */
  cta: string;
};

// The compact news card of the listing windows and related lists. Client-safe, so the server listing (NewsCard) and
// the client feed (NewsFeed) render the same markup from the same card fields.
export function NewsCompactCard({ story, cta }: NewsCompactCardProps) {
  const { image } = story;
  // The card's text names the link, so its photo is decorative; a story without one gets a cover, so every card lines up.
  return (
    <ContentCard
      href={`/news/${story.slug}`}
      title={story.title}
      excerpt={story.summary || undefined}
      meta={<time dateTime={story.published}>{formatDate(story.date)}</time>}
      tag={story.category}
      cta={cta}
      extraClassName="news-card"
      media={
        image ? (
          <>
            <NewsPhoto image={{ ...image, alt: "", credit: "" }} sizes="(max-width: 899px) 100vw, 400px" />
            {image.video ? <PlayBadge /> : null}
          </>
        ) : undefined
      }
      cover={{ label: story.category, seed: story.slug }}
    />
  );
}
