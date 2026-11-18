"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type MouseEvent, type ReactNode } from "react";
import "@/app/listing.css";
import { beginRequest, canRequest, createFeed, fail, receive, retry, type FeedState } from "@/lib/listing-feed";
import { breatherSceneIndex, cardSceneIndex } from "@/lib/listing-pages";
import { listingWindowScene } from "@/lib/rigs/states/listing-windows";

export type ListingGridProps = {
  cards: ReactNode[];
  basePath: string;
  page: number;
  pages: number;
  /** Base scene key of the listing; every card turns the stage to its own window of it. */
  scene: string;
  /** HUD label of the window chapters. */
  chapter: string;
  /** Shown above the first window, such as the listing's eyebrow. */
  intro?: ReactNode;
  /** Shown after the pager, such as a disclaimer. */
  outro?: ReactNode;
};

const SKELETON_COUNT = 3;
const WINDOW_CLASS = "chapter chapter--wide chapter--listing";
const GRID_ITEMS = "ul.listing-grid > li";

// A card's identity is the href of its first link. It only decides whether an appended card is already on screen.
function cardKey(card: Element): string | null {
  return card.querySelector("a[href]")?.getAttribute("href") ?? null;
}

function readKeys(root: HTMLElement): string[] {
  const keys: string[] = [];
  for (const card of Array.from(root.querySelectorAll(GRID_ITEMS))) {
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
  return Array.from(doc.querySelectorAll<HTMLLIElement>(GRID_ITEMS));
}

// The same markup the server renders for a later page: a breather where only the stage shows, then the page's window.
// The spine sees the taller page and rebuilds its timeline, and the motion layer registers the new cards' reveals.
function appendWindow(target: HTMLElement, cards: HTMLLIElement[], scene: string, chapter: string, page: number): void {
  const breather = document.createElement("div");
  breather.className = "chapter chapter--breather";
  breather.setAttribute("data-scene", listingWindowScene(scene, breatherSceneIndex(page)));
  breather.setAttribute("aria-hidden", "true");
  const grid = document.createElement("ul");
  grid.className = "listing-grid";
  grid.append(...cards);
  const inner = document.createElement("div");
  inner.className = "chapter__inner";
  inner.append(grid);
  const section = document.createElement("section");
  section.className = WINDOW_CLASS;
  section.setAttribute("data-chapter", chapter);
  section.append(inner);
  target.append(breather, section);
}

// Cards appended via DOMParser bypass React, so their links are plain anchors. Only appended cards (marked
// data-listing-appended) get click handling here; server-rendered cards keep their own Next Link handling.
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
// windows from one page can never outlive it.
export function ListingGrid(props: ListingGridProps) {
  return <ListingFeed key={`${props.basePath}|${props.page}`} {...props} />;
}

function ListingFeed({ cards, basePath, page, pages, scene, chapter, intro, outro }: ListingGridProps) {
  const router = useRouter();
  const live = useFeedLive();
  const windowsRef = useRef<HTMLDivElement>(null);
  // React renders no children here, so the windows appended into it are never reconciled away.
  const moreRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [feed, setFeed] = useState<FeedState>(() => createFeed(page, pages, []));
  const feedRef = useRef<FeedState>(feed);
  const controllerRef = useRef<AbortController | null>(null);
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
      const next = started.page + 1;
      fetchCards(`${basePath}/page/${next}`, controller.signal).then(
        (items) => {
          const more = moreRef.current;
          if (controller.signal.aborted || !more) return;
          const seen = new Set(feedRef.current.keys);
          const keys: string[] = [];
          const fresh: HTMLLIElement[] = [];
          items.forEach((item, index) => {
            const key = cardKey(item);
            if (key !== null) {
              if (seen.has(key)) return;
              seen.add(key);
              keys.push(key);
            }
            const node = document.importNode(item, true);
            node.setAttribute("data-listing-appended", "");
            // The index is the card's place on its own page, as the server numbered it, so a skipped duplicate never shifts the rest.
            node.setAttribute("data-scene", listingWindowScene(scene, cardSceneIndex(next, index)));
            fresh.push(node);
          });
          const [first] = fresh;
          if (first) appendWindow(more, fresh, scene, chapter, next);
          if (focusAppended) {
            // Retry unmounted the focused button with the error block. Focus the first new card, or the status line
            // (which announces the result) when the page held only cards already on screen.
            const target = first ?? statusRef.current;
            if (target) {
              target.tabIndex = -1;
              target.focus({ preventScroll: false });
            }
          }
          commit(receive(feedRef.current, requestId, keys));
          rearmSentinel();
        },
      ).catch(() => {
        if (!controller.signal.aborted) commit(fail(feedRef.current, requestId));
      });
    },
    [basePath, scene, chapter, commit, rearmSentinel],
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

  const onWindowsClick = (event: MouseEvent<HTMLDivElement>) => {
    const href = clientHref(event);
    if (href === null) return;
    event.preventDefault();
    router.push(href);
  };

  useEffect(() => {
    const windows = windowsRef.current;
    const sentinel = sentinelRef.current;
    if (!windows || !sentinel) return;

    const controller = new AbortController();
    controllerRef.current = controller;
    commit(createFeed(page, pages, readKeys(windows)));

    let sentinelObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      sentinelObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) loadNext();
        },
        { rootMargin: "0px 0px 240px 0px" },
      );
      sentinelObserver.observe(sentinel);
    }
    sentinelObserverRef.current = sentinelObserver;

    return () => {
      controller.abort();
      controllerRef.current = null;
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

  return (
    <div className="listing">
      {intro ? <div className="listing__panel listing__intro">{intro}</div> : null}

      <div ref={windowsRef} className="listing__windows" onClick={onWindowsClick}>
        <ListingWindow cards={cards} page={page} scene={scene} chapter={chapter} />
        <div ref={moreRef} data-listing-more />
      </div>

      <div className="listing__panel listing__foot">
        {feed.status === "loading" ? <ListingSkeletons /> : null}

        <div ref={sentinelRef} data-listing-sentinel aria-hidden="true" />

        <div ref={statusRef} data-listing-status aria-live="polite">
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

        {/* Server HTML keeps the pager for crawlers and readers without JavaScript. Once the feed is live it appends every
            page itself, so the pager returns only as a way on when a page request fails. */}
        {pages > 1 && (!live || feed.status === "error") ? <ListingPager basePath={basePath} page={page} pages={pages} /> : null}

        {outro ? <div className="listing__outro">{outro}</div> : null}
      </div>
    </div>
  );
}

const noSubscribe = () => () => {};

/**
 * False in server HTML and while hydrating, true once the client feed runs. The numbered pager renders until then, so
 * crawlers and readers without JavaScript keep it; a live feed loads every window itself and drops it.
 */
export function useFeedLive(): boolean {
  return useSyncExternalStore(noSubscribe, () => true, () => false);
}

type ListingWindowProps = { cards: ReactNode[]; page: number; scene: string; chapter: string };

/** One 3x3 window. Every card turns the stage to its own listing scene, numbered from the window's page. */
export function ListingWindow({ cards, page, scene, chapter }: ListingWindowProps) {
  return (
    <section className={WINDOW_CLASS} data-chapter={chapter}>
      <div className="chapter__inner">
        <ul className="listing-grid">
          {cards.map((card, index) => (
            <li
              key={`${page}-${index}`}
              className="listing-grid__item listing-grid__card"
              data-scene={listingWindowScene(scene, cardSceneIndex(page, index))}
            >
              {card}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The pause before a later window, where only the stage shows. */
export function ListingBreather({ page, scene }: { page: number; scene: string }) {
  return <div className="chapter chapter--breather" data-scene={listingWindowScene(scene, breatherSceneIndex(page))} aria-hidden="true" />;
}

export function ListingSkeletons() {
  return (
    <div className="listing-grid listing-skeletons" aria-hidden="true">
      {Array.from({ length: SKELETON_COUNT }, (_, i) => (
        <div key={i} className="listing-grid__skeleton" />
      ))}
    </div>
  );
}

/** Numbered pages of a listing, for crawlers and readers without JavaScript. */
export function ListingPager({ basePath, page, pages }: { basePath: string; page: number; pages: number }) {
  const pageHref = (n: number) => (n === 1 ? basePath : `${basePath}/page/${n}`);
  return (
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
            <Link className="listing-pager__link" href={pageHref(n)} aria-label={`Page ${n}`} aria-current={n === page ? "page" : undefined}>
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
  );
}
