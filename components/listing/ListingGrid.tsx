"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import "@/app/listing.css";

export type ListingGridProps = {
  cards: ReactNode[];
  basePath: string;
  page: number;
  pages: number;
  heroIndex?: number;
};

// Server renders every card visible. Client JS only adds `is-armed` to the grid and `is-visible` per card;
// the mobile fade rules in listing.css apply only while `is-armed` is present.
export function ListingGrid({ cards, basePath, page, pages, heroIndex }: ListingGridProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );

    root.querySelectorAll<HTMLElement>(".listing-grid__card").forEach((card) => observer.observe(card));
    root.classList.add("is-armed");
    return () => observer.disconnect();
  }, [page, cards.length]);

  const hero = heroIndex !== undefined && heroIndex >= 0 && heroIndex < cards.length ? heroIndex : undefined;
  const pageHref = (n: number) => (n === 1 ? basePath : `${basePath}/page/${n}`);

  return (
    <div ref={rootRef} className="listing">
      <ul className="listing-grid">
        {cards.map((card, index) => {
          const isHero = index === hero;
          const className = isHero ? "listing-grid__item listing-grid__item--hero" : "listing-grid__item listing-grid__card";
          return (
            <li key={`${page}-${index}`} className={className}>
              {card}
            </li>
          );
        })}
      </ul>

      {pages > 1 ? (
        <nav className="listing-pager" aria-label="Pagination">
          <ol className="listing-pager__list">
            <li>
              {page > 1 ? (
                <Link className="listing-pager__link listing-pager__link--step" href={pageHref(page - 1)} rel="prev" aria-label="Previous page">
                  Previous
                </Link>
              ) : (
                <span className="listing-pager__link listing-pager__link--step" aria-disabled="true">
                  Previous
                </span>
              )}
            </li>
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
              <li key={n}>
                <Link
                  className="listing-pager__link"
                  href={pageHref(n)}
                  aria-label={`Page ${n}`}
                  aria-current={n === page ? "page" : undefined}
                >
                  {n}
                </Link>
              </li>
            ))}
            <li>
              {page < pages ? (
                <Link className="listing-pager__link listing-pager__link--step" href={pageHref(page + 1)} rel="next" aria-label="Next page">
                  Next
                </Link>
              ) : (
                <span className="listing-pager__link listing-pager__link--step" aria-disabled="true">
                  Next
                </span>
              )}
            </li>
          </ol>
        </nav>
      ) : null}
    </div>
  );
}
