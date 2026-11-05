import type { Post } from "@/lib/blog";
import type { NewsItem } from "@/lib/news";
import type { ProductCaseStudy } from "@/lib/product-case-studies";
import { must } from "@/lib/must";

// Related reading for the end of an article. Ranking is by topical overlap first, so every page links
// to the pages that share its subject, and ends in slug order so the same inputs always give the same links.

type Entry = { slug: string; tags: readonly string[] };

const sharedTags = (a: Entry, b: Entry) => {
  const own = new Set(a.tags.map((tag) => tag.toLowerCase()));
  return new Set(b.tags.map((tag) => tag.toLowerCase()).filter((tag) => own.has(tag))).size;
};

// `score` lists the ranking keys after tag overlap, best-first; higher always wins.
function rank<T extends Entry>(subject: T, all: readonly T[], n: number, score: (candidate: T) => number[]): T[] {
  const scored = all
    .filter((candidate) => candidate.slug !== subject.slug)
    .map((candidate) => ({ candidate, keys: [sharedTags(subject, candidate), ...score(candidate)] }));
  scored.sort((a, b) => {
    for (let k = 0; k < a.keys.length; k++) if (a.keys[k] !== b.keys[k]) return must(b.keys[k], "rank key") - must(a.keys[k], "rank key");
    return a.candidate.slug.localeCompare(b.candidate.slug);
  });
  return scored.slice(0, Math.max(0, n)).map(({ candidate }) => candidate);
}

const time = (stamp: string) => Date.parse(stamp) || 0;

// Shared tags, then the same desk, then the newest.
export const relatedNews = (item: NewsItem, all: readonly NewsItem[], n: number) =>
  rank(item, all, n, (other) => [Number(other.category === item.category), time(other.published)]);

// Shared tags, then the newest.
export const relatedPosts = (post: Post, all: readonly Post[], n: number) => rank(post, all, n, (other) => [time(other.published)]);

// Shared tags, then the same product, then the most recently updated.
export const relatedStudies = (study: ProductCaseStudy, all: readonly ProductCaseStudy[], n: number) =>
  rank(study, all, n, (other) => [Number(other.product === study.product), time(`${other.modified}T00:00:00Z`)]);
