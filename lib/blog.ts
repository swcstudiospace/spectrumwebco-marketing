import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import { site, type Faq } from "@/lib/content";
import { must } from "@/lib/must";
import { hostOf } from "@/lib/own-url";
import { resolveRepoTokens } from "@/lib/repo-tokens";
import { resolveSeoFields } from "@/lib/seo-text";

export const WORDS_PER_MINUTE = 220;

// Turbopack traces an fs call only as far as its path resolves statically; a directory parameter makes it trace the
// whole project. So each content directory is a module-level constant with its fs calls written beside it, and the
// loaders take a ContentSource instead of a path.
export type ContentSource = { dir: string; list: () => string[]; read: (file: string) => string };

export type ContentFile = { file: string; text: string };

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export const BLOG_SOURCE: ContentSource = {
  dir: BLOG_DIR,
  list: () => fs.readdirSync(BLOG_DIR),
  read: (file) => fs.readFileSync(path.join(BLOG_DIR, file), "utf8"),
};

export type PostSection = { id: string; title: string; html: string };

export type Post = {
  slug: string;
  title: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  date: string;
  published: string;
  modified: string;
  author: string;
  tags: string[];
  minutes: number;
  words: number;
  intro: string;
  sections: PostSection[];
  faq: Faq[];
};

const attr = (value: string) => value.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const DECODED: Record<string, string | undefined> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };

// Only links a reader can follow safely become anchors; anything else (javascript:, data:, a relative path) stays as its label.
const SAFE_HREF = /^(?:https?:|mailto:|#|\/(?![/\\]))/i;

const escapeHtml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// The rendered HTML goes into dangerouslySetInnerHTML (case studies, article beats), and NEWS_CONTENT_DIR can point
// the news loader at a directory outside the repo. No content file uses raw HTML (lib/blog.test.ts lexes every file
// under content/ to hold that), so any raw HTML token, block or inline, is shown as text instead of being passed
// through to the page.
const markdown = new Marked({
  gfm: true,
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      if (!SAFE_HREF.test(href)) return text;
      const external = /^https?:\/\//i.test(href);
      // A bare "[3]" footnote says nothing out of context, so it names the source it points to.
      const cite = external ? /^\[(\d+)\]$/.exec(text) : null;
      const label = cite ? ` aria-label="${attr(`Source ${cite[1]}: ${title || hostOf(href)}`)}"` : "";
      const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${attr(href)}"${title ? ` title="${attr(title)}"` : ""}${attrs}${label}>${text}</a>`;
    },
  },
});

// A table wider than a phone column scrolls inside a focusable region, so keyboard users can reach clipped columns.
// The region is named after the nearest preceding h2/h3, so a screen reader announces which table it is.
const TABLE_OR_HEADING = /<h([23])\b[^>]*>([\s\S]*?)<\/h\1>|<table>/g;

export const toHtml = (source: string) => {
  let heading = "";
  return markdown
    .parse(source, { async: false })
    .trim()
    .replace(TABLE_OR_HEADING, (match, _level: string, inner: string | undefined) => {
      if (inner !== undefined) {
        // marked emits heading HTML, so its text is entity-encoded. One pass, so "&amp;lt;" decodes to "&lt;" and not "<".
        heading = inner.replace(/<[^>]*>/g, "").replace(/&(amp|lt|gt|quot|#39);/g, (entity, name: string) => DECODED[name] ?? entity).replace(/\s+/g, " ").trim();
        return match;
      }
      const label = heading ? `Table: ${heading}` : "Table";
      // Escapes only ampersands that would read as a character reference: "Q&A" stays literal, "&amp;" stays "&amp;".
      return `<div class="prose-table" role="region" aria-label="${attr(label.replace(/&(?=#?\w+;)/g, "&amp;"))}" tabindex="0"><table>`;
    })
    .replace(/<\/table>/g, "</table></div>");
};

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export function splitSections(body: string) {
  const parts: { title: string; lines: string[] }[] = [{ title: "", lines: [] }];
  let fenced = false;
  for (const line of body.split("\n")) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    const heading = fenced ? null : line.match(/^##\s+(.+?)\s*#*\s*$/);
    if (heading) parts.push({ title: must(heading[1], "heading title"), lines: [] });
    else must(parts[parts.length - 1], "section").lines.push(line);
  }
  return parts;
}

export function toDate(value: unknown) {
  if (value instanceof Date) return value.toLocaleDateString("en-CA", { timeZone: "Australia/Sydney" });
  return String(value ?? "").slice(0, 10);
}

// A date that does not parse would reach feeds and sitemaps as "Invalid Date", so it fails the build at the file that owns it.
export function toStamp(value: unknown, owner: string) {
  const parsed = value instanceof Date ? value : new Date(String(value ?? ""));
  if (Number.isNaN(parsed.getTime())) throw new Error(`${owner}: date ${JSON.stringify(value ?? null)} is not a valid date`);
  return parsed.toISOString();
}

export function toFaq(value: unknown): Faq[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const { q, a } = item as Record<string, unknown>;
    const question = String(q ?? "").trim();
    const answer = String(a ?? "").trim();
    return question && answer ? [{ q: question, a: answer }] : [];
  });
}

function resolveTokens(file: string, text: string) {
  try {
    return resolveRepoTokens(text);
  } catch (error) {
    throw new Error(`Content file "${file}": ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}

// Pure: front matter and body in, entry out, so tests need no files. A draft is not built, so it is not held to the
// checks a published entry must pass, and parses to null. Registry facts are written as {{repo:...}} tokens
// (lib/repo-tokens.ts) and resolved before the front matter is parsed, so the page, feeds and JSON-LD all read the
// registry; a bad token fails the build naming the file, never reading as a missing post.
export function parsePost({ file, text }: ContentFile): Post | null {
  const { data, content } = matter(resolveTokens(file, text));
  if (data.draft) return null;
  const [lead, ...rest] = splitSections(content);
  const words = content.split(/\s+/).filter(Boolean).length;
  const title = String(data.title ?? file);
  const description = String(data.description ?? "");
  return {
    slug: file.replace(/\.md$/, ""),
    title,
    description,
    // Same bounds as a news story's: an override or a derived title or description outside them fails the build.
    ...resolveSeoFields(data, title, description, (field, rule) => new Error(`Content file "${file}": ${field} ${rule}`)),
    date: toDate(data.date),
    published: toStamp(data.date, `Content file "${file}"`),
    modified: toStamp(data.modified ?? data.updated ?? data.date, `Content file "${file}"`),
    author: String(data.author ?? site.brand),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    words,
    intro: toHtml(must(lead, "lead section").lines.join("\n")),
    sections: rest.map((s) => ({ id: slugify(s.title), title: s.title, html: toHtml(s.lines.join("\n")) })),
    faq: toFaq(data.faq),
  };
}

export function parseCollection(files: readonly ContentFile[]): Post[] {
  return files.flatMap((file) => parsePost(file) ?? []).sort((a, b) => b.published.localeCompare(a.published));
}

const isMissing = (error: unknown) => error instanceof Error && "code" in error && error.code === "ENOENT";

// Every entry file of a source. A missing directory is a broken checkout or a wrong NEWS_CONTENT_DIR, never an empty collection.
export function contentFiles(source: ContentSource): ContentFile[] {
  let names: string[];
  try {
    names = source.list();
  } catch (error) {
    if (isMissing(error)) throw new Error(`Content directory "${source.dir}" does not exist`, { cause: error });
    throw error;
  }
  return names.filter((f) => f.endsWith(".md") && !f.startsWith("_")).map((file) => ({ file, text: source.read(file) }));
}

// A slug names one file, so a lookup reads that file alone. collectionFile is the one rule for which slugs have an entry.
export function collectionFile(slug: string): string | null {
  if (!slug || slug.startsWith("_") || /[\\/]/.test(slug) || slug.includes("..")) return null;
  return `${slug}.md`;
}

// The file a slug names, or null when the slug has no entry file.
export function contentFile(source: ContentSource, slug: string): ContentFile | null {
  const file = collectionFile(slug);
  if (!file) return null;
  try {
    return { file, text: source.read(file) };
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

export function getPosts(): Post[] {
  return parseCollection(contentFiles(BLOG_SOURCE));
}

export function getPost(slug: string) {
  const file = contentFile(BLOG_SOURCE, slug);
  return (file && parsePost(file)) ?? undefined;
}
