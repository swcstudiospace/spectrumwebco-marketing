import { SocialIcon } from "@/components/FooterIcons";
import { NewsPhoto, PlayBadge } from "@/components/news/NewsPhoto";
import { news } from "@/lib/content";
import { isOwnUrl } from "@/lib/own-url";
import { compactCount, xIntent, type XMedia, type XPost, type XSegment } from "@/lib/x-post";

const stamp = new Intl.DateTimeFormat("en-AU", { dateStyle: "medium", timeStyle: "short", timeZone: "Australia/Sydney" });

const when = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : stamp.format(d);
};

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

function Verified() {
  return (
    <svg className="x-post__badge" viewBox="0 0 22 22" role="img" aria-label="Verified account">
      <path
        d="M20.4 11c0-1.3-.8-2.4-1.9-3 .4-1.2.1-2.6-.8-3.5s-2.3-1.2-3.5-.8C13.6 2.6 12.4 1.8 11 1.8S8.4 2.6 7.8 3.7c-1.2-.4-2.6-.1-3.5.8s-1.2 2.3-.8 3.5C2.4 8.6 1.6 9.7 1.6 11s.8 2.4 1.9 3c-.4 1.2-.1 2.6.8 3.5s2.3 1.2 3.5.8c.6 1.1 1.8 1.9 3.2 1.9s2.6-.8 3.2-1.9c1.2.4 2.6.1 3.5-.8s1.2-2.3.8-3.5c1.1-.6 1.9-1.7 1.9-3Z"
        fill="currentColor"
      />
      <path d="m6.9 11.2 2.9 2.9 5.4-5.6" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Text({ segments }: { segments: XSegment[] }) {
  return (
    <p className="x-post__text">
      {segments.map((s, n) =>
        s.kind === "text" || !s.href ? (
          <span key={n}>{s.text}</span>
        ) : (
          <a key={n} href={s.href} {...ext}>
            {s.text}
          </a>
        ),
      )}
    </p>
  );
}

const asImage = (m: XMedia, post: XPost, alt: string) => ({ src: m.url, alt: m.alt || alt, width: m.width, height: m.height, credit: `@${post.author.handle}`, href: post.url });

function Media({ post, alt }: { post: XPost; alt: string }) {
  if (post.sensitive) return null;
  if (post.photos.length) {
    const shown = post.photos.slice(0, 4);
    return (
      <div className={`x-post__photos x-post__photos--${shown.length}`}>
        {shown.map((p) => (
          <a key={p.url} href={post.url} {...ext} className="x-post__photo">
            <NewsPhoto image={asImage(p, post, alt)} sizes={shown.length > 1 ? "(max-width: 1199px) 50vw, 260px" : "(max-width: 1199px) 100vw, 520px"} />
          </a>
        ))}
      </div>
    );
  }
  if (post.video) {
    const poster = { url: post.video.poster, width: post.video.width, height: post.video.height, alt };
    return (
      <a href={post.url} {...ext} className="x-post__video">
        <NewsPhoto image={asImage(poster, post, alt)} sizes="(max-width: 1199px) 100vw, 520px" />
        <PlayBadge label={news.article.watchOnX} />
      </a>
    );
  }
  return null;
}

function Card({ post }: { post: XPost }) {
  const card = post.card;
  if (!card || isOwnUrl(card.url)) return null;
  return (
    <a href={card.url} {...ext} className="x-post__card">
      {card.image ? <NewsPhoto image={asImage(card.image, post, card.title)} sizes="(max-width: 1199px) 100vw, 520px" className="x-post__card-image" /> : null}
      <span className="x-post__card-body">
        <span className="x-post__card-domain">{card.domain}</span>
        <span className="x-post__card-title">{card.title}</span>
        {card.description ? <span className="x-post__card-desc">{card.description}</span> : null}
      </span>
    </a>
  );
}

function Author({ post, small }: { post: XPost; small?: boolean }) {
  const { author } = post;
  return (
    <a href={author.url} {...ext} className={small ? "x-post__author x-post__author--small" : "x-post__author"}>
      {author.avatar ? (
        <img className="x-post__avatar" src={author.avatar} width={small ? 24 : 44} height={small ? 24 : 44} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />
      ) : null}
      <span className="x-post__names">
        <span className="x-post__name">
          {author.name}
          {author.verified ? <Verified /> : null}
        </span>
        <span className="x-post__handle">@{author.handle}</span>
      </span>
    </a>
  );
}

export function XPostCard({ post, alt }: { post: XPost; alt: string }) {
  const quoted = post.quoted;
  return (
    <article className="x-post" aria-label={`Post by ${post.author.name} on X`} data-reveal>
      <header className="x-post__head">
        <Author post={post} />
        <a href={post.url} {...ext} className="x-post__logo" aria-label={news.article.viewOnX}>
          <SocialIcon name="x" />
        </a>
      </header>
      {post.segments.length ? <Text segments={post.segments} /> : null}
      <Media post={post} alt={alt} />
      <Card post={post} />
      {quoted ? (
        <div className="x-post__quote">
          <p className="x-post__quote-label">{news.article.quoting}</p>
          <Author post={quoted} small />
          {quoted.segments.length ? <Text segments={quoted.segments} /> : null}
          <Media post={quoted} alt={alt} />
          <Card post={quoted} />
        </div>
      ) : null}
      <footer className="x-post__foot">
        <a href={post.url} {...ext} className="x-post__time">
          <time dateTime={post.createdAt}>{when(post.createdAt)}</time>
        </a>
        <span className="x-post__stats">
          <span>
            <strong>{compactCount(post.likes)}</strong> likes
          </span>
          <span>
            <strong>{compactCount(post.replies)}</strong> replies
          </span>
        </span>
      </footer>
      <nav className="x-post__actions" aria-label="Respond on X">
        <a href={xIntent(post.id, "reply")} {...ext}>
          {news.article.reply}
        </a>
        <a href={xIntent(post.id, "repost")} {...ext}>
          {news.article.repost}
        </a>
        <a href={xIntent(post.id, "like")} {...ext}>
          {news.article.like}
        </a>
        <a href={post.url} {...ext} className="x-post__view">
          {news.article.viewOnX}
        </a>
      </nav>
    </article>
  );
}
