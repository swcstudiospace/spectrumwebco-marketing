"use client";

import { memo, useCallback, useEffect, useEffectEvent, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "@tanstack/react-pacer";
import { useWindowVirtualizer } from "@tanstack/react-virtual";
import "@/app/listing.css";
import { ListingBreather, ListingPager, ListingSkeletons, ListingWindow, useFeedLive } from "@/components/listing/ListingGrid";
import { NewsCompactCard } from "@/components/news/NewsCompactCard";
import {
  buildTagIndex,
  feedWindows,
  filterSearch,
  filterStories,
  isFiltered,
  NO_FILTER,
  queryTerms,
  readFilter,
  searchEntry,
  windowCount,
  type FeedFilter,
  type FeedStory,
  type TagCount,
} from "@/lib/news-filter";

type NewsFeedProps = {
  /** The JSON feed of every story's card fields (app/news/feed.json/route.ts). */
  src: string;
  /** Listing path; the numbered pager links its /page/N routes. */
  basePath: string;
  /** The lead story has its own chapter above, so the unfiltered feed starts after it. A filtered feed searches it too. */
  leadSlug: string | null;
  /** The first window, rendered on the server for first paint and crawlers. */
  first: FeedStory[];
  /** Pages of the archive after the lead, for the pager. */
  pages: number;
  /** Every story, the count the unfiltered feed reports. */
  total: number;
  /** The most used tags, shown as chips. The rest come from the feed once it loads. */
  topTags: TagCount[];
  desks: readonly string[];
  scene: string;
  chapter: string;
  intro?: ReactNode;
  /** The card call to action, news.read. */
  cta: string;
};

type Status = "idle" | "loading" | "ready" | "error";

const SEARCH_DELAY = 150;
// Windows render from memory, so the next one can wait until the reader is within about a screen of the end.
const SENTINEL_MARGIN = "0px 0px 600px 0px";

const storyCount = (n: number) => `${n} ${n === 1 ? "story" : "stories"}`;

// The filter lives in the URL (?q=&desk=&tag=), so a filtered view is shareable and survives a reload. The URL is read as
// an external store: server HTML and hydration see no query, then the client switches to the link's filter.
const searchListeners = new Set<() => void>();

function subscribeSearch(listener: () => void) {
  searchListeners.add(listener);
  window.addEventListener("popstate", listener);
  return () => {
    searchListeners.delete(listener);
    window.removeEventListener("popstate", listener);
  };
}

function replaceFilter(next: FeedFilter) {
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${filterSearch(next)}${window.location.hash}`);
  searchListeners.forEach((listener) => listener());
}

// After hydration the client owns every window: it loads the feed once, then renders, searches and filters each 3x3 window
// from memory. Windows keep the server's markup and scene numbering, so the 3D stage turns per card as before.
export function NewsFeed({ src, basePath, leadSlug, first, pages, total, topTags, desks, scene, chapter, intro, cta }: NewsFeedProps) {
  const live = useFeedLive();
  const rootRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  // ADR: keep HTML/Server-render flow untouched; Query only for the client-side feed fetch (/news/feed.json).
  // The first window (`first`) still renders on the server for first paint; useQuery fetches the full feed
  // client-side after hydration/idle, gated by `enabled: shouldFetch` (the flag) to preserve the pre-Query timing.
  const [shouldFetch, setShouldFetch] = useState(false);
  // The reader reached the end of the server window before the feed arrived: show skeletons until it does.
  const [waiting, setWaiting] = useState(false);
  const search = useSyncExternalStore(
    subscribeSearch,
    () => window.location.search,
    () => "",
  );
  const filter = useMemo(() => readFilter(search, desks), [search, desks]);
  const filterKey = filterSearch(filter);
  // Windows shown for one filter; another filter starts again from its first window.
  const [shownFor, setShownFor] = useState({ key: "", count: 1 });
  const shown = shownFor.key === filterKey ? shownFor.count : 1;

  const feedQuery = useQuery({
    queryKey: ["news-feed", src],
    queryFn: async ({ signal }) => {
      const response = await fetch(src, { signal, credentials: "same-origin" });
      if (!response.ok) throw new Error(`News feed request failed with ${response.status}`);
      const data: unknown = await response.json();
      if (!Array.isArray(data)) throw new Error("News feed is not a list");
      return data as FeedStory[];
    },
    enabled: shouldFetch,
    retry: false,
  });
  const stories = feedQuery.data ?? null;
  const status: Status = !shouldFetch ? "idle" : feedQuery.isError ? "error" : feedQuery.data ? "ready" : "loading";
  const startFetch = useCallback(() => setShouldFetch(true), []);
  const { isError: feedIsError, refetch: refetchFeed } = feedQuery;
  // Explicit retry: after an error the next load refetches; otherwise it just arms the one-time fetch.
  const load = useCallback(() => {
    if (feedIsError) void refetchFeed();
    else startFetch();
  }, [feedIsError, refetchFeed, startFetch]);

  // The feed loads when the browser is idle after hydration, or sooner on the first touch of a control or the sentinel.
  // A shared filtered link needs it to show anything, so it loads straight away.
  useEffect(() => {
    const now = isFiltered(readFilter(window.location.search, desks));
    const idle = !now && typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(startFetch, { timeout: 2000 }) : null;
    const timer = idle === null ? window.setTimeout(startFetch, now ? 0 : 300) : 0;
    return () => {
      if (idle !== null) window.cancelIdleCallback(idle);
      window.clearTimeout(timer);
    };
  }, [desks, startFetch]);

  // Matching text is folded once per load, so a search only scans prepared strings.
  const entries = useMemo(() => stories?.map(searchEntry) ?? null, [stories]);
  const tagIndex = useMemo(() => (stories ? buildTagIndex(stories.map((story) => story.tags)) : null), [stories]);
  const filtered = isFiltered(filter);
  const pool = useMemo(() => {
    if (!entries) return null;
    if (!isFiltered(filter)) return entries.filter((entry) => entry.story.slug !== leadSlug).map((entry) => entry.story);
    return filterStories(entries, filter);
  }, [entries, filter, leadSlug]);

  const totalWindows = pool ? windowCount(pool.length) : pages;
  const windows = useMemo(() => (pool ? feedWindows(pool, shown) : [first]), [pool, shown, first]);

  // A changed filter replaces the windows with the first one of its results. The page shrinks or grows, and the spine's
  // ResizeObserver (lib/motion/spine.ts, `growth`) sees the new height and rebuilds its timeline from the scenes then in
  // the page, for a shorter page as well as a longer one. Cards keep positional keys, so a result set of the same height
  // keeps the same scene elements and the spine's beats stay valid without a rebuild.
  const applyFilter = useCallback(
    (next: FeedFilter) => {
      replaceFilter(next);
      load();
      const root = rootRef.current;
      if (root && root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start" });
    },
    [load],
  );

  const advance = useEffectEvent(() => {
    if (!pool) {
      setWaiting(true);
      load();
      return;
    }
    if (shown < windowCount(pool.length)) setShownFor({ key: filterKey, count: shown + 1 });
  });

  // Re-observing after every change reports the sentinel's current intersection, so a sentinel still in view once a
  // window lands (or once the feed arrives) asks for the next one.
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (records) => {
        if (records.some((record) => record.isIntersecting)) advance();
      },
      { rootMargin: SENTINEL_MARGIN },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [pool, shown]);

  const retry = () => {
    setWaiting(true);
    load();
  };

  const loadingMore = waiting && status === "loading";

  return (
    <div ref={rootRef} className="listing news-feed">
      <div className="listing__panel listing__intro">
        {intro}
        <FeedControls
          filter={filter}
          desks={desks}
          topTags={topTags}
          moreTags={tagIndex}
          count={pool ? storyCount(filtered ? pool.length : total) : filtered ? "Loading stories…" : storyCount(total)}
          onFilter={applyFilter}
          onTouch={load}
        />
      </div>

      {pool && pool.length === 0 ? (
        <div className="listing__panel news-feed__empty">
          <p className="news-feed__empty-title">No stories match these filters.</p>
          <p>Try fewer words, another desk or another tag.</p>
          <button type="button" className="news-feed__clear" onClick={() => applyFilter(NO_FILTER)}>
            Clear filters
          </button>
        </div>
      ) : (
        <FeedWindows windows={windows} scene={scene} chapter={chapter} cta={cta} />
      )}

      <div className="listing__panel listing__foot">
        {loadingMore ? <ListingSkeletons /> : null}

        <div ref={sentinelRef} data-listing-sentinel aria-hidden="true" />

        <div data-listing-status aria-live="polite">
          {loadingMore ? <span className="visually-hidden">Loading more stories.</span> : null}
          {status === "error" ? (
            <div role="alert">
              <p>Could not load more stories.</p>
              <button type="button" data-listing-retry onClick={retry}>
                Try again
              </button>
            </div>
          ) : null}
          {pool && totalWindows > 1 && windows.length >= totalWindows ? <p data-listing-end>You have reached the end.</p> : null}
        </div>

        {/* Readers without JavaScript page through the archive; the live feed needs no pager unless it failed to load. */}
        {pages > 1 && (!live || status === "error") ? <ListingPager basePath={basePath} page={1} pages={pages} /> : null}
      </div>
    </div>
  );
}

type FeedWindowsProps = { windows: FeedStory[][]; scene: string; chapter: string; cta: string };

// Virtual (TanStack) for listing windows: the WINDOW virtualizer, because the
// feed scrolls with the page — the element virtualizer ResizeObserver-observes
// its scroll element, and window is not an Element (it threw and tripped the
// /news error boundary in production). The virtualizer measures every
// window and reports the visible range (overscan 2). Off-range windows get
// content-visibility paint containment instead of DOM removal — removing
// nodes would break the spine's scene timeline and keyboard/Tab access, so
// this is the parity-safe use of Virtual. The 1-per-window phone rule lives
// in listing.css (single column below 900px) and is untouched. Before first
// measurement (SSR, tests) every window renders without containment —
// identical to the pre-adoption markup.
const FeedWindows = memo(function FeedWindows({ windows, scene, chapter, cta }: FeedWindowsProps) {
  // react-hooks/incompatible-library: the virtualizer returns measureElement,
  // which the React Compiler cannot memoize; FeedWindows is explicitly
  // memo()-ed and the virtualizer is recreated only with window count, so the
  // skip is safe and the component stays correctly memoized.
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useWindowVirtualizer({
    count: windows.length,
    estimateSize: () => 800,
    overscan: 2,
  });
  const items = virtualizer.getVirtualItems();
  const contained = virtualizer.getTotalSize() > 0 && items.length > 0;
  const visible = useMemo(() => new Set(contained ? items.map((item) => item.index) : windows.map((_, index) => index)), [contained, items, windows]);
  return (
    <div className="listing__windows">
      {windows.map((stories, index) => {
        // The placeholder must be the height the virtualizer measured for this window: a contained window
        // reserves exactly its real height, so entering or leaving containment changes no geometry. The old
        // flat 800px guess (against a real ~2322px) collapsed every window the reader scrolled past and made
        // the boundary between windows jump in both directions. Before a window is first measured, the
        // estimate stands in; it is off-screen then, so the correction is invisible.
        const measured = Math.round(virtualizer.measurementsCache[index]?.size ?? 0);
        const style = visible.has(index) ? undefined : ({ contentVisibility: "auto", containIntrinsicSize: `auto ${measured > 0 ? measured : 800}px` } as CSSProperties);
        return (
          <div
            key={index}
            ref={(element) => {
              if (element) virtualizer.measureElement(element);
            }}
            data-index={index}
            style={style}
          >
            <FeedWindow stories={stories} page={index + 1} scene={scene} chapter={chapter} cta={cta} />
          </div>
        );
      })}
    </div>
  );
});

type FeedWindowProps = { stories: FeedStory[]; page: number; scene: string; chapter: string; cta: string };

function FeedWindow({ stories, page, scene, chapter, cta }: FeedWindowProps) {
  // Each card is the only child of its grid item, so one constant key keeps the card element in its slot when the
  // results change: its reveal stays registered and the spine's scene elements stay the same nodes.
  const cards = stories.map((story) => <NewsCompactCard key="card" story={story} cta={cta} />);
  return (
    <>
      {page > 1 ? <ListingBreather page={page} scene={scene} /> : null}
      <ListingWindow cards={cards} page={page} scene={scene} chapter={chapter} />
    </>
  );
}

type FeedControlsProps = {
  filter: FeedFilter;
  desks: readonly string[];
  topTags: TagCount[];
  /** Every tag, once the feed has loaded. */
  moreTags: TagCount[] | null;
  count: string;
  onFilter: (next: FeedFilter) => void;
  /** First touch of a control: start loading the feed. */
  onTouch: () => void;
};

function FeedControls({ filter, desks, topTags, moreTags, count, onFilter, onTouch }: FeedControlsProps) {
  const id = useId();
  const [text, setText] = useState(filter.q);
  const [seenQ, setSeenQ] = useState(filter.q);
  const [debouncedText, debouncer] = useDebouncedValue(text, { wait: SEARCH_DELAY });
  const filterRef = useRef(filter);

  // A query set from outside the box (a shared link, Clear filters) replaces its text; the reader's own search, which
  // the URL keeps tidied, leaves the box as typed. Adjusted while rendering, so the box never shows a stale query.
  if (filter.q !== seenQ) {
    setSeenQ(filter.q);
    if (queryTerms(text).join(" ") !== queryTerms(filter.q).join(" ")) setText(filter.q);
  }

  // Pacer (beta) replaces the manual 150ms timer: same delay, same word-change guard, auto-cancel on unmount.
  // Only a change of words refilters: an added space is the same search.
  useEffect(() => {
    filterRef.current = filter;
  });
  useEffect(() => {
    const current = filterRef.current;
    const next = { ...current, q: debouncedText };
    if (filterSearch(next) !== filterSearch(current)) onFilter(next);
  }, [debouncedText, onFilter]);

  const onQuery = (value: string) => {
    setText(value);
    onTouch();
  };

  // A pending search goes with the pick, so a chip never drops the words just typed.
  const pick = (next: Partial<FeedFilter>) => {
    debouncer.cancel();
    onFilter({ ...filter, q: text, ...next });
  };

  const topKeys = new Set(topTags.map((tag) => tag.key));
  const rest = moreTags?.filter((tag) => !topKeys.has(tag.key)) ?? [];
  const restValue = rest.some((tag) => tag.key === filter.tag) ? filter.tag : "";

  // A reveal block of its own: the intro's eyebrow above rises in from 42px below, and controls that stayed put would
  // take that slide across their first label. Rising on the same mapping, the eyebrow starts first and stays clear.
  return (
    <form className="news-feed__controls" role="search" aria-label="Filter stories" data-reveal onSubmit={(event) => event.preventDefault()}>
      <div className="field news-feed__search">
        <label className="field__label" htmlFor={`${id}-q`}>
          Search stories
        </label>
        <input
          id={`${id}-q`}
          className="field__input"
          type="search"
          name="q"
          value={text}
          placeholder="Search titles, summaries and tags"
          autoComplete="off"
          spellCheck={false}
          onFocus={onTouch}
          onChange={(event) => onQuery(event.target.value)}
        />
      </div>

      <fieldset className="news-feed__group">
        <legend className="news-feed__legend">Desk</legend>
        <div className="news-feed__chips">
          {["", ...desks].map((desk) => (
            <button key={desk || "all"} type="button" className="news-feed__chip" aria-pressed={filter.desk === desk} onClick={() => pick({ desk })}>
              {desk || "All"}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="news-feed__group">
        <legend className="news-feed__legend">Tags</legend>
        <div className="news-feed__chips">
          {topTags.map((tag) => (
            <button
              key={tag.key}
              type="button"
              className="news-feed__chip"
              aria-pressed={filter.tag === tag.key}
              onClick={() => pick({ tag: filter.tag === tag.key ? "" : tag.key })}
            >
              {tag.label}
            </button>
          ))}
          <label className="visually-hidden" htmlFor={`${id}-tag`}>
            More tags
          </label>
          <select
            id={`${id}-tag`}
            className="field__input field__select news-feed__more"
            value={restValue}
            data-active={restValue ? "" : undefined}
            onFocus={onTouch}
            onPointerDown={onTouch}
            onChange={(event) => pick({ tag: event.target.value })}
          >
            <option value="">More tags</option>
            {rest.map((tag) => (
              <option key={tag.key} value={tag.key}>
                {tag.label} ({tag.count})
              </option>
            ))}
          </select>
        </div>
      </fieldset>

      <div className="news-feed__summary">
        <p className="news-feed__count" aria-live="polite">
          {count}
        </p>
        {isFiltered(filter) ? (
          <button type="button" className="news-feed__clear" onClick={() => pick(NO_FILTER)}>
            Clear filters
          </button>
        ) : null}
      </div>
    </form>
  );
}
