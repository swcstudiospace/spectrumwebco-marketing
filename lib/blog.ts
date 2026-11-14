import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";
import { site, type Faq } from "@/lib/content";
import { must } from "@/lib/must";
import { deriveValidSeoDescription, deriveValidSeoTitle } from "@/lib/seo-text";

const DIR = path.join(process.cwd(), "content", "blog");
export const WORDS_PER_MINUTE = 220;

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

function hostOf(href: string) {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
}

const markdown = new Marked({
  gfm: true,
  renderer: {
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const external = /^https?:\/\//.test(href);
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

// Same bounds as a news story's: a derived title or description that falls outside them fails the build.
const derivationError = (file: string, field: string) => (rule: string) => new Error(`Content file "${file}": derived ${field} ${rule}`);

function read(file: string, dir: string): Post | null {
  const { data, content } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
  // A draft is not built, so it is not held to the checks a published entry must pass.
  if (data.draft) return null;
  const [lead, ...rest] = splitSections(content);
  const words = content.split(/\s+/).filter(Boolean).length;
  return {
    slug: file.replace(/\.md$/, ""),
    title: String(data.title ?? file),
    description: String(data.description ?? ""),
    seoTitle: String(data.seo_title ?? "").trim() || deriveValidSeoTitle(String(data.title ?? file), derivationError(file, "seo_title")),
    seoDescription: String(data.seo_description ?? "").trim() || deriveValidSeoDescription(String(data.description ?? ""), derivationError(file, "seo_description")),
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

export function readCollection(dir: string): Post[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
    .flatMap((f) => read(f, dir) ?? [])
    .sort((a, b) => b.published.localeCompare(a.published));
}

export function getPosts(): Post[] {
  return readCollection(DIR);
}

// A slug names one file, so a lookup reads that file alone. collectionFile is the one rule for which slugs have an entry.
export function collectionFile(slug: string): string | null {
  if (!slug || slug.startsWith("_") || /[\\/]/.test(slug) || slug.includes("..")) return null;
  return `${slug}.md`;
}

function readEntry(dir: string, slug: string): Post | undefined {
  const file = collectionFile(slug);
  if (!file || !fs.existsSync(path.join(dir, file))) return undefined;
  return read(file, dir) ?? undefined;
}

export function getPost(slug: string) {
  return readEntry(DIR, slug);
}

export function formatDate(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}
