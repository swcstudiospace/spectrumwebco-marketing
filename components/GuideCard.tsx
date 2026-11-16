import Link from "next/link";
import { LockIcon } from "@/components/Lock";
import { formatDate } from "@/lib/blog";
import { guidesCopy } from "@/lib/content";
import type { Guide } from "@/lib/guides";
import "@/app/content-card.css";

type GuideCardProps = {
  guide: Guide;
  unlocked?: boolean;
  // The compact content card of the listing windows and the account list; the full card is the featured guide's.
  compact?: boolean;
};

export function GuideCard({ guide, unlocked, compact }: GuideCardProps) {
  const classes = ["product-card", "post-card", "guide-card", compact ? "product-card--compact content-card" : "", unlocked ? "" : "guide-card--locked"]
    .filter(Boolean)
    .join(" ");
  const badge = (
    <span className={unlocked ? "badge badge--live" : "badge badge--soft guide-card__lock"}>
      {unlocked ? "Unlocked" : (
        <>
          <LockIcon /> {guidesCopy.locked}
        </>
      )}
    </span>
  );
  const date = (
    <>
      <time dateTime={guide.date}>{formatDate(guide.date)}</time> · {guide.minutes} {guidesCopy.guide.minutes}
    </>
  );
  const more = (
    <>
      {unlocked ? guidesCopy.read : guidesCopy.unlock}
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
        <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );

  if (compact) {
    return (
      <Link href={`/guides/${guide.slug}`} className={classes} data-reveal>
        <span className="content-card__meta">
          <span>{date}</span>
          {badge}
        </span>
        <span className="content-card__title">{guide.title}</span>
        {guide.description ? <span className="content-card__excerpt">{guide.description}</span> : null}
        <span className="content-card__foot">
          <span className="content-card__more">{more}</span>
        </span>
      </Link>
    );
  }

  return (
    <Link href={`/guides/${guide.slug}`} className={classes} data-reveal>
      <span className="product-card__meta">
        <span className="product-card__index">{date}</span>
        {badge}
      </span>
      <span className="product-card__name">{guide.title}</span>
      {guide.description ? <span className="product-card__blurb">{guide.description}</span> : null}
      <span className="product-card__more">{more}</span>
    </Link>
  );
}
