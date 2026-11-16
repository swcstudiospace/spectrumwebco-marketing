import Link from "next/link";
import { blog } from "@/lib/content";
import { formatDate, type Post } from "@/lib/blog";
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
      <Link href={`/blog/${post.slug}`} className="product-card product-card--compact post-card content-card" data-reveal>
        <span className="content-card__meta">
          <span>{meta}</span>
        </span>
        <span className="content-card__title">{post.title}</span>
        {post.description ? <span className="content-card__excerpt">{post.description}</span> : null}
        <span className="content-card__foot">
          <span className="content-card__more">
            {blog.read}
            {arrow}
          </span>
        </span>
      </Link>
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
