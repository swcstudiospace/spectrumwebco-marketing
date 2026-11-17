// Pure helpers behind the /news feed: canonical tags, matching a story against the reader's filters, URL state and
// window slicing. Nothing here touches the file system, so the server (lib/news.ts, the feed route) and the client feed
// (components/news/NewsFeed.tsx) share one implementation.
import { PAGE_SIZE } from "@/lib/listing-pages";

export type FeedImage = { src: string; width: number; height: number; alt: string; video?: true };

/** One story's card fields, as /news/feed.json serves them. No body text. */
export type FeedStory = {
  slug: string;
  title: string;
  summary: string;
  category: string;
  /** Canonical tag labels. */
  tags: string[];
  /** Content date, `YYYY-MM-DD`. */
  date: string;
  /** ISO timestamp, the card's `<time dateTime>`. */
  published: string;
  image: FeedImage | null;
};

/** A canonical tag: its key, the spelling shown for it and how many stories carry it. */
export type TagCount = { key: string; label: string; count: number };

/** The reader's filters. `desk` is a category or ""; `tag` is a tag key or "". */
export type FeedFilter = { q: string; desk: string; tag: string };

export const NO_FILTER: FeedFilter = { q: "", desk: "", tag: "" };

// Clear synonyms only, from folded key to folded key. Case and spacing variants never need an entry: folding merges
// them. Keep this list short; a tag that only looks related ("Open models", "Coding agents") stays its own tag.
const TAG_ALIASES: Readonly<Record<string, string>> = {
  "ai agents": "agents",
  humanoid: "humanoids",
  "humanoid robots": "humanoids",
  "open-weight": "open weights",
  "open-weight models": "open weights",
  // Run-together spellings of a two-word tag.
  openweights: "open weights",
  opensource: "open source",
  physicalai: "physical ai",
  worldmodels: "world models",
  sovereignai: "sovereign ai",
  bigtech: "big tech",
  huggingface: "hugging face",
};

const tidy = (text: string) => text.trim().split(/\s+/).join(" ");

const fold = (text: string) => tidy(text).toLowerCase();

/** The canonical key of a tag: case-folded, whitespace collapsed, and a clear synonym mapped to its target. */
export function tagKey(tag: string): string {
  const folded = fold(tag);
  // hasOwn: a tag spelled like an Object.prototype member ("constructor") is not an alias.
  return Object.hasOwn(TAG_ALIASES, folded) ? TAG_ALIASES[folded] : folded;
}

const capitals = (text: string) => text.replace(/[^A-Z]/g, "").length;

// Most used first; of two spellings used equally often the one with fewer capitals wins, so sentence case is the house
// style, and a final code-point comparison keeps the choice the same in every build.
function bestSpelling(spellings: ReadonlyMap<string, number>): string | undefined {
  let best: string | undefined;
  let bestCount = 0;
  for (const [spelling, count] of spellings) {
    const better =
      best === undefined ||
      count > bestCount ||
      (count === bestCount && (capitals(spelling) < capitals(best) || (capitals(spelling) === capitals(best) && spelling < best)));
    if (better) {
      best = spelling;
      bestCount = count;
    }
  }
  return best;
}

/**
 * The canonical vocabulary of a set of stories' raw tags, most used first. A tag counts once per story. Each key shows
 * its most frequent spelling; an alias spelling ("AI agents") never names its target ("Agents"), unless the target is
 * never spelled out, when the key itself is capitalised.
 */
export function buildTagIndex(lists: Iterable<readonly string[]>): TagCount[] {
  const counts = new Map<string, number>();
  const spellings = new Map<string, Map<string, number>>();
  for (const list of lists) {
    const seen = new Set<string>();
    for (const raw of list) {
      const spelling = tidy(raw);
      if (!spelling) continue;
      const key = tagKey(spelling);
      if (spelling.toLowerCase() === key) {
        const own = spellings.get(key) ?? new Map<string, number>();
        own.set(spelling, (own.get(spelling) ?? 0) + 1);
        spellings.set(key, own);
      }
      if (seen.has(key)) continue;
      seen.add(key);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return Array.from(counts, ([key, count]) => ({
    key,
    label: bestSpelling(spellings.get(key) ?? new Map()) ?? key.charAt(0).toUpperCase() + key.slice(1),
    count,
  })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "en"));
}

/** Key → label lookup of an index. */
export function tagLabels(index: readonly TagCount[]): ReadonlyMap<string, string> {
  return new Map(index.map(({ key, label }) => [key, label]));
}

/** A story's raw tags as canonical labels, in their original order, each key once. */
export function canonicalTags(raw: readonly string[], labels: ReadonlyMap<string, string>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const tag of raw) {
    if (!tidy(tag)) continue;
    const key = tagKey(tag);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(labels.get(key) ?? tidy(tag));
  }
  return out;
}

/** A story prepared for matching once, so a keystroke never re-folds every story's text. */
export type SearchEntry = { story: FeedStory; text: string; tags: readonly string[] };

export function searchEntry(story: FeedStory): SearchEntry {
  return { story, text: fold([story.title, story.summary, ...story.tags].join(" ")), tags: story.tags.map(tagKey) };
}

/** The words of a query. Every word has to appear in a story's title, summary or tags. */
export function queryTerms(q: string): string[] {
  return fold(q).split(" ").filter(Boolean);
}

export function isFiltered(filter: FeedFilter): boolean {
  return queryTerms(filter.q).length > 0 || Boolean(filter.desk) || Boolean(filter.tag);
}

export function matchesStory(entry: SearchEntry, filter: FeedFilter, terms: readonly string[] = queryTerms(filter.q)): boolean {
  if (filter.desk && entry.story.category !== filter.desk) return false;
  if (filter.tag && !entry.tags.includes(filter.tag)) return false;
  return terms.every((term) => entry.text.includes(term));
}

/** The stories that match every filter, in feed order. */
export function filterStories(entries: readonly SearchEntry[], filter: FeedFilter): FeedStory[] {
  const terms = queryTerms(filter.q);
  return entries.filter((entry) => matchesStory(entry, filter, terms)).map((entry) => entry.story);
}

/** How many 3x3 windows a list fills. */
export function windowCount(total: number, size = PAGE_SIZE): number {
  return Math.ceil(Math.max(0, total) / size);
}

/** The first `count` windows of a list, one array per window. */
export function feedWindows<T>(items: readonly T[], count: number, size = PAGE_SIZE): T[][] {
  const windows: T[][] = [];
  const last = Math.min(Math.max(0, Math.floor(count)), windowCount(items.length, size));
  for (let w = 0; w < last; w++) windows.push(items.slice(w * size, (w + 1) * size));
  return windows;
}

/**
 * Reads ?q=&desk=&tag= into a filter. An unknown desk is dropped; a tag is kept as its canonical key, so a link to a tag
 * no story carries any more shows the empty state and its Clear filters control.
 */
export function readFilter(search: string, desks: readonly string[]): FeedFilter {
  const params = new URLSearchParams(search);
  const desk = fold(params.get("desk") ?? "");
  return {
    q: tidy(params.get("q") ?? ""),
    desk: desks.find((d) => d.toLowerCase() === desk) ?? "",
    tag: tagKey(params.get("tag") ?? ""),
  };
}

/** The query string of a filter: "" when nothing is set, so the plain URL stays plain. */
export function filterSearch(filter: FeedFilter): string {
  const params = new URLSearchParams();
  const q = tidy(filter.q);
  if (q) params.set("q", q);
  if (filter.desk) params.set("desk", filter.desk);
  if (filter.tag) params.set("tag", filter.tag);
  const search = params.toString();
  return search ? `?${search}` : "";
}
