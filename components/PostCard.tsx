import Link from "next/link";
import { blog } from "@/lib/content";
import type { Post } from "@/lib/blog";
import { formatDate } from "@/lib/dates";
import { ContentCard } from "@/components/ContentCard";
import "@/app/content-card.css";

type PostCardProps = {
  post: Post;
  // The compact content card of the listing windows and related lists; the full card is the featured post's.
  compact?: boolean;
};

const arrow = (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function PostCard({ post, compact }: PostCardProps) {
  const meta = (
    <>
      <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.minutes} {blog.post.minutes}
    </>
  );

  if (compact) {
    return (
      <ContentCard
        href={`/blog/${post.slug}`}
        title={post.title}
        excerpt={post.description || undefined}
        meta={<time dateTime={post.date}>{formatDate(post.date)}</time>}
        readingTime={`${post.minutes} min`}
        tags={post.tags}
        cta={blog.read}
        cover={{ label: post.tags[0] ?? "Blog", seed: post.slug }}
      />
    );
  }

  return (
    <Link href={`/blog/${post.slug}`} className="product-card post-card" data-reveal>
      <span className="product-card__meta">
        <span className="product-card__index">{meta}</span>
      </span>
      <span className="product-card__name">{post.title}</span>
      {post.description ? <span className="product-card__blurb">{post.description}</span> : null}
      {post.tags.length ? (
        <span className="tag-list">
          {post.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </span>
      ) : null}
      <span className="product-card__more">
        {blog.read}
        {arrow}
      </span>
    </Link>
  );
}
