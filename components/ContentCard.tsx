import Link from "next/link";
import { useId, type CSSProperties, type ReactNode } from "react";
import "@/app/content-card.css";

type ContentCardProps = {
  href: string;
  title: string;
  excerpt?: string;
  meta: ReactNode;
  tag?: string;
  tags?: string[];
  readingTime?: string;
  cta: string;
  // A decorative photo; without one the card draws a generative cover so every card in a window lines up.
  media?: ReactNode;
  cover?: { label: string; seed: string };
  extraClassName?: string;
};

// FNV-1a: the same seed always draws the same cover, on the server and in every build.
function hash(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function coverStyle(seed: string): CSSProperties {
  const h = hash(seed);
  return {
    "--cover-step": `${18 + (h % 4) * 6}px`,
    "--cover-angle": `${[30, 45, 60, 120, 135, 150][(h >>> 2) % 6]}deg`,
    "--cover-x": `${12 + ((h >>> 5) % 60)}%`,
    "--cover-y": `${18 + ((h >>> 11) % 50)}%`,
    "--cover-cut": `${14 + ((h >>> 17) % 4) * 8}%`,
  } as CSSProperties;
}

function glyph(label: string) {
  const words = label.trim().split(/[\s/-]+/).filter(Boolean);
  const letters = words.length > 1 ? words[0][0] + words[1][0] : label.trim().slice(0, 2);
  return letters.toUpperCase() || "··";
}

const arrow = (
  <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// The compact listing card shared by blog, news, guides and case studies. The whole card is one link, so nothing
// inside it is interactive.
export function ContentCard({ href, title, excerpt, meta, tag, tags, readingTime, cta, media, cover, extraClassName }: ContentCardProps) {
  // The whole card is the link, so its name would otherwise read every chip, date and the CTA; the title alone names it.
  const titleId = useId();
  const className = ["product-card product-card--compact post-card content-card", extraClassName].filter(Boolean).join(" ");
  const chips = tags?.slice(0, 3) ?? [];

  return (
    <Link href={href} className={className} data-reveal aria-labelledby={titleId}>
      {media ? (
        <span className="content-card__media">{media}</span>
      ) : cover ? (
        <span className="content-card__media content-card__cover" style={coverStyle(cover.seed)} aria-hidden="true">
          <span className="content-card__glyph">{glyph(cover.label)}</span>
          <span className="content-card__cover-label">{cover.label}</span>
        </span>
      ) : null}
      <span className="content-card__meta">
        {tag ? <span className="tag">{tag}</span> : null}
        <span className="content-card__when">
          {meta}
          {readingTime ? <> · {readingTime}</> : null}
        </span>
      </span>
      <span id={titleId} className="content-card__title">
        {title}
      </span>
      {excerpt ? <span className="content-card__excerpt">{excerpt}</span> : null}
      {chips.length ? (
        <span className="content-card__tags">
          {chips.map((chip) => (
            <span key={chip} className="tag">
              {chip}
            </span>
          ))}
        </span>
      ) : null}
      <span className="content-card__foot">
        <span className="content-card__more">
          {cta}
          {arrow}
        </span>
      </span>
    </Link>
  );
}
