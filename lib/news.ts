import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import {
  contentFile,
  contentFiles,
  splitSections,
  slugify,
  toDate,
  toFaq,
  toHtml,
  toStamp,
  WORDS_PER_MINUTE,
  type ContentFile,
  type ContentSource,
  type PostSection,
} from "@/lib/blog";
import { site, type Faq } from "@/lib/content";
import { buildTagIndex, canonicalTags, tagLabels, type FeedStory, type TagCount } from "@/lib/news-filter";
import { resolveSeoFields } from "@/lib/seo-text";
import { getXPost, xPostId, type XPost } from "@/lib/x-post";
import { hostOf, isOwnHost } from "@/lib/own-url";
import { must } from "@/lib/must";
import { PAPER } from "@/lib/rigs/states/paper";

// NEWS_CONTENT_DIR is the e2e fixtures seam.
const NEWS_DIR = process.env.NEWS_CONTENT_DIR ? path.resolve(process.env.NEWS_CONTENT_DIR) : path.join(process.cwd(), "content", "news");

export const NEWS_SOURCE: ContentSource = {
  dir: NEWS_DIR,
  list: () => fs.readdirSync(NEWS_DIR),
  read: (file) => fs.readFileSync(path.join(NEWS_DIR, file), "utf8"),
};

export const NEWS_CATEGORIES = ["SI", "Tech", "Web3"] as const;

export type NewsCategory = (typeof NEWS_CATEGORIES)[number];

export type NewsSource = { title: string; url: string; domain: string };

export type NewsImage = { src: string; alt: string; width: number; height: number; credit: string; href?: string; video?: boolean };

export type NewsItem = {
  slug: string;
  title: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  date: string;
  published: string;
  modified: string;
  author: string;
  category: NewsCategory;
  tags: string[];
  minutes: number;
  words: number;
  intro: string;
  sections: PostSection[];
  faq: Faq[];
  x: string | null;
  image: NewsImage | null;
  sources: NewsSource[];
};

export type NewsMedia = { post: XPost | null; hero: NewsImage | null; gallery: NewsImage[] };

const humanise = (slug: string) => slug.replace(/[-_]+/g, " ").replace(/^\w/, (c) => c.toUpperCase());

function toCategory(value: unknown): NewsCategory {
  const raw = String(value ?? "").trim().toLowerCase();
  const normalized = raw === "ai" ? "si" : raw;
  return NEWS_CATEGORIES.find((c) => c.toLowerCase() === normalized) ?? "Tech";
}

// An https URL or a path on this site. "//host" and "/\host" are protocol-relative to a browser, so they are neither.
const isHttpsOrSitePath = (value: string) => /^https:\/\//.test(value) || /^\/(?![/\\])/.test(value);

function toImage(value: unknown, alt: unknown, credit: unknown, title: string): NewsImage | null {
  const data: Record<string, unknown> = value && typeof value === "object" ? (value as Record<string, unknown>) : { src: value };
  const src = String(data.src ?? data.url ?? "").trim();
  if (!isHttpsOrSitePath(src)) return null;
  const href = String(data.href ?? "").trim();
  return {
    src,
    alt: String(data.alt ?? alt ?? title),
    width: Number(data.width) || 1600,
    height: Number(data.height) || 900,
    credit: String(data.credit ?? credit ?? site.brand),
    href: isHttpsOrSitePath(href) ? href : undefined,
  };
}

function toSources(value: unknown): NewsSource[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const data: Record<string, unknown> = item && typeof item === "object" ? (item as Record<string, unknown>) : { url: item };
    const url = String(data.url ?? "").trim();
    if (!/^https?:\/\//.test(url)) return [];
    const domain = hostOf(url);
    return [{ title: String(data.title ?? data.label ?? domain).trim() || domain, url, domain }];
  });
}

// Pure: front matter and body in, story out, so tests need no files. A draft is not built, so it is not held to the
// checks a published story must pass, and parses to null.
export function parseStory({ file, text }: ContentFile): NewsItem | null {
  const { data, content } = matter(text);
  if (data.draft) return null;
  const slug = file.replace(/\.md$/, "");
  const title = String(data.title ?? "").trim() || humanise(slug);
  const summary = String(data.summary ?? data.description ?? "").trim();
  const [lead, ...rest] = splitSections(content);
  // The article rig has one state per section (PAPER.sections), so extra sections would render as chapters that all
  // share the last scene. Cap here instead of collapsing silently, and say so naming the story.
  if (rest.length > PAPER.sections) {
    console.warn(`News story "${slug}": ${rest.length} sections exceed the ${PAPER.sections} Rotary Press states; sections ${PAPER.sections + 1} and beyond are dropped`);
  }
  const words = content.split(/\s+/).filter(Boolean).length + summary.split(/\s+/).filter(Boolean).length;
  // Stored as the canonical post URL whatever the file wrote (a bare id or any x.com/twitter.com form), so every
  // consumer, the RSS <comments> element among them, gets a link.
  const xId = typeof data.x === "string" ? xPostId(data.x) : null;
  return {
    slug,
    title,
    summary,
    ...resolveSeoFields(data, title, summary, (field, rule) => new Error(`News story "${slug}": ${field} ${rule}`)),
    date: toDate(data.date),
    published: toStamp(data.date, `News story "${slug}"`),
    modified: toStamp(data.modified ?? data.updated ?? data.date, `News story "${slug}"`),
    author: String(data.author ?? site.brand),
    category: toCategory(data.category),
    tags: toTags(data.tags),
    minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    words,
    intro: toHtml(must(lead, "lead section").lines.join("\n")),
    sections: rest.slice(0, PAPER.sections).map((s) => ({ id: slugify(s.title), title: s.title, html: toHtml(s.lines.join("\n")) })),
    faq: toFaq(data.faq),
    x: xId ? `https://x.com/i/status/${xId}` : null,
    image: toImage(data.image, data.image_alt, data.image_credit, title),
    sources: toSources(data.sources),
  };
}

// Content files keep whatever tag spellings they were written with; `tags` is the raw list, before canonicalTags.
function toTags(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : [];
}

/**
 * Every tag of the published stories, canonicalised (lib/news-filter.ts), most used first. Parses front matter only, so a
 * single story page can show canonical labels without parsing every story's body.
 */
export const getNewsTags = cache((): TagCount[] =>
  buildTagIndex(
    contentFiles(NEWS_SOURCE).flatMap(({ text }) => {
      const { data } = matter(text);
      return data.draft ? [] : [toTags(data.tags)];
    }),
  ),
);

function withCanonicalTags(item: NewsItem, labels: ReadonlyMap<string, string>): NewsItem {
  return { ...item, tags: canonicalTags(item.tags, labels) };
}

export function getNews(): NewsItem[] {
  const labels = tagLabels(getNewsTags());
  return contentFiles(NEWS_SOURCE)
    .flatMap((file) => parseStory(file) ?? [])
    .map((item) => withCanonicalTags(item, labels))
    .sort((a, b) => b.published.localeCompare(a.published));
}

// Reads only the file the slug names (and the tag vocabulary). A slug that collectionFile rejects, or a draft, has no story.
export function getNewsItem(slug: string): NewsItem | undefined {
  const file = contentFile(NEWS_SOURCE, slug);
  const item = file && parseStory(file);
  return item ? withCanonicalTags(item, tagLabels(getNewsTags())) : undefined;
}

/** A story's card fields for the client feed: what the compact card renders, plus canonical tags for filtering. */
export function feedStory(item: NewsItem, hero: NewsImage | null): FeedStory {
  return {
    slug: item.slug,
    title: item.title,
    summary: item.summary,
    category: item.category,
    tags: item.tags,
    date: item.date,
    published: item.published,
    image: hero
      ? { src: hero.src, width: hero.width, height: hero.height, alt: hero.alt, ...(hero.video ? { video: true as const } : {}) }
      : null,
  };
}

function fromPost(post: XPost, title: string): NewsImage[] {
  if (post.sensitive) return [];
  const credit = `@${post.author.handle} on X`;
  const photos: NewsImage[] = post.photos.map((p) => ({ src: p.url, alt: p.alt || title, width: p.width, height: p.height, credit, href: post.url }));
  if (!photos.length && post.video) {
    photos.push({ src: post.video.poster, alt: title, width: post.video.width, height: post.video.height, credit, href: post.url, video: true });
  }
  return photos;
}

function fromCard(post: XPost): NewsImage | null {
  const card = post.card;
  if (!card?.image || isOwnHost(card.domain) || isOwnHost(hostOf(card.url))) return null;
  return { src: card.image.url, alt: card.image.alt || card.title, width: card.image.width, height: card.image.height, credit: card.domain, href: card.url };
}

export async function getNewsMedia(item: NewsItem): Promise<NewsMedia> {
  const post = item.x ? await getXPost(item.x) : null;
  const pool = post ? [...fromPost(post, item.title), ...(post.quoted ? fromPost(post.quoted, item.title) : [])] : [];
  const card = post ? (fromCard(post) ?? (post.quoted ? fromCard(post.quoted) : null)) : null;
  const hero = item.image ?? pool[0] ?? card;
  return { post, hero, gallery: pool.filter((img) => img.src !== hero?.src) };
}

export async function getNewsWithMedia() {
  const items = getNews();
  const media = await Promise.all(items.map(getNewsMedia));
  return items.map((item, n) => ({ item, media: media[n] }));
}
