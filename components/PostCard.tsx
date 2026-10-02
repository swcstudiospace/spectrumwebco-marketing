import Link from "next/link";
import { blog } from "@/lib/content";
import { formatDate, type Post } from "@/lib/blog";

type PostCardProps = {
  post: Post;
  compact?: boolean;
};

export function PostCard({ post, compact }: PostCardProps) {
  return (
    <Link href={`/blog/${post.slug}`} className={compact ? "product-card product-card--compact post-card" : "product-card post-card"} data-reveal>
      <span className="product-card__meta">
        <span className="product-card__index">
          <time dateTime={post.date}>{formatDate(post.date)}</time> · {post.minutes} {blog.post.minutes}
        </span>
      </span>
      <span className="product-card__name">{post.title}</span>
      {post.description ? <span className="product-card__blurb">{post.description}</span> : null}
      {post.tags.length && !compact ? (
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
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </Link>
  );
}
