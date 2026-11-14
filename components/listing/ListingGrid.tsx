"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import "@/app/listing.css";
import { beginRequest, canRequest, createFeed, fail, receive, retry, type FeedState } from "@/lib/listing-feed";

export type ListingGridProps = {
  cards: ReactNode[];
  basePath: string;
  page: number;
  pages: number;
};

const SKELETON_COUNT = 3;

// A card's identity is the href of its first link. It only decides whether an appended card is already on screen.
function cardKey(card: Element): string | null {
  return card.querySelector("a[href]")?.getAttribute("href") ?? null;
}

function readKeys(grid: HTMLElement): string[] {
  const keys: string[] = [];
  for (const card of Array.from(grid.children)) {
    const key = cardKey(card);
    if (key !== null) keys.push(key);
  }
  return keys;
}

// Known trade-off: each page request downloads the whole next-page document (the 3D stage markup and JSON-LD) to read its
// cards. A card-only route would cut the bytes; it is not built, so the cost stays on infinite scroll only.
async function fetchCards(url: string, signal: AbortSignal): Promise<HTMLLIElement[]> {
  const response = await fetch(url, { signal, credentials: "same-origin" });
  if (!response.ok) throw new Error(`Listing request failed with ${response.status}`);
  const doc = new DOMParser().parseFromString(await response.text(), "text/html");
  if (!doc.querySelector("ul.listing-grid")) throw new Error("Listing response has no grid");
  return Array.from(doc.querySelectorAll<HTMLLIElement>("ul.listing-grid > li"));
}

// Cards appended via DOMParser bypass React, so their links are plain anchors. Only appended cards (marked
// data-listing-appended) get grid click handling; server-rendered cards keep their own Next Link handling.
// The handler returns the client href only when the browser should not handle the click itself.
function clientHref(event: MouseEvent<HTMLElement>): string | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  if (!(event.target instanceof Element)) return null;
  const anchor = event.target.closest("li[data-listing-appended] a[href]");
  if (!anchor || !event.currentTarget.contains(anchor)) return null;
  if (anchor.hasAttribute("download")) return null;
  const target = anchor.getAttribute("target");
  if (target && target !== "_self") return null;
  const url = new URL(anchor.getAttribute("href") ?? "", window.location.href);
  if (url.origin !== window.location.origin) return null;
  return url.pathname + url.search + url.hash;
}

// Server output is identical either way. The inner feed remounts whenever the route changes, so appended
// cards from one page can never outlive it.
export function ListingGrid(props: ListingGridProps) {
  return <ListingFeed key={`${props.basePath}|${props.page}`} {...props} />;
}

function ListingFeed({ cards, basePath, page, pages }: ListingGridProps) {
  const router = useRouter();
  const rootRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const [feed, setFeed] = useState<FeedState>(() => createFeed(page, pages, []));
  const feedRef = useRef<FeedState>(feed);
  const controllerRef = useRef<AbortController | null>(null);
  const fadeRef = useRef<IntersectionObserver | null>(null);
  const sentinelObserverRef = useRef<IntersectionObserver | null>(null);
  const retryFocusRef = useRef(false);
  const retryButtonRef = useRef<HTMLButtonElement>(null);

  const commit = useCallback((next: FeedState) => {
    feedRef.current = next;
    setFeed(next);
  }, []);

  const rearmSentinel = useCallback(() => {
    const observer = sentinelObserverRef.current;
    const sentinel = sentinelRef.current;
    if (!observer || !sentinel) return;
    // Observing again reports the sentinel's current intersection, so a still-visible sentinel re-triggers.
    observer.unobserve(sentinel);
    observer.observe(sentinel);
  }, []);

  const load = useCallback(
    (started: FeedState, requestId: number, focusAppended: boolean) => {
      const controller = controllerRef.current;
      if (!controller) return;
      fetchCards(`${basePath}/page/${started.page + 1}`, controller.signal).then(
        (items) => {
          const grid = gridRef.current;
          if (controller.signal.aborted || !grid) return;
          const seen = new Set(feedRef.current.keys);
          const keys: string[] = [];
          let firstAppended: HTMLLIElement | null = null;
          for (const item of items) {
            const key = cardKey(item);
            if (key !== null) {
              if (seen.has(key)) continue;
              seen.add(key);
              keys.push(key);
            }
            item.setAttribute("data-listing-appended", "");
            const node = document.importNode(item, true);
            grid.appendChild(node);
            firstAppended ??= node;
            if (fadeRef.current && node instanceof Element && node.classList.contains("listing-grid__card")) {
              fadeRef.current.observe(node);
            }
          }
          if (focusAppended && firstAppended !== null) {
            // Retry unmounted the focused button with the error block; move focus to the first new card.
            firstAppended.tabIndex = -1;
            // Mobile cards stay faded out until the fade observer marks them, so mark this one now.
            firstAppended.classList.add("is-visible");
            firstAppended.focus({ preventScroll: false });
          }
          commit(receive(feedRef.current, requestId, keys));
          rearmSentinel();
        },
      ).catch(() => {
        if (!controller.signal.aborted) commit(fail(feedRef.current, requestId));
      });
    },
    [basePath, commit, rearmSentinel],
  );

  const loadNext = useCallback(() => {
    const current = feedRef.current;
    if (!canRequest(current)) return;
    const { state: started, requestId } = beginRequest(current);
    commit(started);
    load(started, requestId, false);
  }, [commit, load]);

  const handleRetry = () => {
    const { state: next, requestId } = retry(feedRef.current);
    if (next === feedRef.current) return;
    retryFocusRef.current = true;
    commit(next);
    load(next, requestId, true);
    rearmSentinel();
  };

  const onGridClick = (event: MouseEvent<HTMLUListElement>) => {
    const href = clientHref(event);
    if (href === null) return;
    event.preventDefault();
    router.push(href);
  };

  useEffect(() => {
    const root = rootRef.current;
    const grid = gridRef.current;
    const sentinel = sentinelRef.current;
    if (!root || !grid || !sentinel) return;

    const controller = new AbortController();
    controllerRef.current = controller;
    commit(createFeed(page, pages, readKeys(grid)));

    let fade: IntersectionObserver | null = null;
    let sentinelObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      sentinelObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) loadNext();
        },
        { rootMargin: "0px 0px 240px 0px" },
      );
      sentinelObserver.observe(sentinel);

      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const observer: IntersectionObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          },
          { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
        );
        fade = observer;
        grid.querySelectorAll<HTMLElement>(".listing-grid__card").forEach((card) => observer.observe(card));
        root.classList.add("is-armed");
      }
    }
    fadeRef.current = fade;
    sentinelObserverRef.current = sentinelObserver;

    return () => {
      controller.abort();
      controllerRef.current = null;
      fade?.disconnect();
      fadeRef.current = null;
      sentinelObserver?.disconnect();
      sentinelObserverRef.current = null;
    };
  }, [basePath, page, pages, commit, loadNext]);

  // A retry unmounts its own button while loading. When that retry fails, focus the replacement button.
  // Sentinel-driven failures never set the flag, so they leave focus where it is.
  useEffect(() => {
    if (feed.status === "loading") return;
    if (feed.status !== "error") {
      retryFocusRef.current = false;
      return;
    }
    if (!retryFocusRef.current) return;
    retryFocusRef.current = false;
    retryButtonRef.current?.focus();
  }, [feed.status]);

  const pageHref = (n: number) => (n === 1 ? basePath : `${basePath}/page/${n}`);
  const skeletons =
    feed.status === "loading"
      ? Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <li key={`skeleton-${i}`} className="listing-grid__skeleton" aria-hidden="true" />
        ))
      : null;

  return (
    <div ref={rootRef} className="listing">
      <ul ref={gridRef} className="listing-grid" onClick={onGridClick}>
        {cards.map((card, index) => (
          <li key={`${page}-${index}`} className="listing-grid__item listing-grid__card">
            {card}
          </li>
        ))}
        {skeletons}
      </ul>

      <div ref={sentinelRef} data-listing-sentinel aria-hidden="true" />

      <div data-listing-status aria-live="polite">
        {feed.status === "loading" ? <span className="visually-hidden">Loading more stories.</span> : null}
        {feed.status === "error" ? (
          <div role="alert">
            <p>Could not load more stories.</p>
            <button type="button" data-listing-retry ref={retryButtonRef} onClick={handleRetry}>
              Try again
            </button>
          </div>
        ) : null}
        {feed.status === "end" && pages > 1 ? <p data-listing-end>You have reached the end.</p> : null}
      </div>

      {pages > 1 ? (
        <nav className="listing-pager" aria-label="Pagination">
          <ol className="listing-pager__list">
            <li>
              {page > 1 ? (
                <Link className="listing-pager__link listing-pager__link--step" href={pageHref(page - 1)} rel="prev" aria-label="Previous page">
                  Previous
                </Link>
              ) : (
                <span className="listing-pager__link listing-pager__link--step">
                  Previous <span className="visually-hidden">(no previous page)</span>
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
                <span className="listing-pager__link listing-pager__link--step">
                  Next <span className="visually-hidden">(no next page)</span>
                </span>
              )}
            </li>
          </ol>
        </nav>
      ) : null}
    </div>
  );
}
