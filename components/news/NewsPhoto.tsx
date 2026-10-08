import type { NewsImage } from "@/lib/news";
import { xImage, xSrcSet } from "@/lib/x-post";

type NewsPhotoProps = {
  image: NewsImage;
  sizes: string;
  className?: string;
  eager?: boolean;
};

export function NewsPhoto({ image, sizes, className, eager }: NewsPhotoProps) {
  return (
    <img
      className={className}
      src={xImage(image.src, "medium")}
      srcSet={xSrcSet(image.src)}
      sizes={sizes}
      width={image.width}
      height={image.height}
      alt={image.alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      referrerPolicy="no-referrer"
    />
  );
}

export function PlayBadge({ label }: { label?: string }) {
  return (
    <span className="news-play" aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" />
      </svg>
      {label ? <span className="news-play__label">{label}</span> : null}
    </span>
  );
}
