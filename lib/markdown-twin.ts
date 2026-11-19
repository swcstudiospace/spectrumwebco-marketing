import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { BLOG_SOURCE, contentFile, getPost, getPosts, splitSections, type ContentSource } from "@/lib/blog";
import type { Faq } from "@/lib/content";
import { absUrl, sourceMarkdown } from "@/lib/feed";
import { must } from "@/lib/must";
import { getNews, getNewsItem, NEWS_SOURCE } from "@/lib/news";
import { getProductCaseStudies, getProductCaseStudy, renderedSections } from "@/lib/product-case-studies";
import { resolveRepoTokens } from "@/lib/repo-tokens";

export const TWIN_COLLECTIONS = ["news", "blog", "case-studies"] as const;

export type TwinCollection = (typeof TWIN_COLLECTIONS)[number];

type TwinMeta = {
  title: string;
  summary: string;
  published: string | null;
  modified: string;
  keywords: readonly string[];
  faq: readonly Faq[];
  // Already-formatted markdown list entries, one per source.
  sources: readonly string[];
  // Narrows the authored body to what the page prints; absent when the body is printed verbatim.
  body?: (markdown: string) => string;
};

type Collection = {
  source: ContentSource;
  slugs: () => string[];
  meta: (slug: string) => TwinMeta | null;
};

// lib/product-case-studies.ts keeps its directory private, so the twin names the same one here, beside its fs calls.
const CASE_STUDIES_DIR = path.join(process.cwd(), "content", "case-studies");

const CASE_STUDIES_SOURCE: ContentSource = {
  dir: CASE_STUDIES_DIR,
  list: () => fs.readdirSync(CASE_STUDIES_DIR),
  read: (file) => fs.readFileSync(path.join(CASE_STUDIES_DIR, file), "utf8"),
};

const collections: Record<TwinCollection, Collection> = {
  news: {
    source: NEWS_SOURCE,
    slugs: () => getNews().map((item) => item.slug),
    meta(slug) {
      const item = getNewsItem(slug);
      if (!item) return null;
      return {
        title: item.title,
        summary: item.summary,
        published: item.published,
        modified: item.modified,
        keywords: [item.category, ...item.tags],
        faq: item.faq,
        sources: item.sources.map((source) => `[${source.title}](${source.url}) (${source.domain})`),
      };
    },
  },
  blog: {
    source: BLOG_SOURCE,
    slugs: () => getPosts().map((post) => post.slug),
    meta(slug) {
      const post = getPost(slug);
      if (!post) return null;
      return { title: post.title, summary: post.description, published: post.published, modified: post.modified, keywords: post.tags, faq: post.faq, sources: [] };
    },
  },
  "case-studies": {
    source: CASE_STUDIES_SOURCE,
    slugs: () => getProductCaseStudies().map((study) => study.slug),
    meta(slug) {
      const study = getProductCaseStudy(slug);
      if (!study) return null;
      return {
        title: study.title,
        summary: study.summary,
        published: study.publishedOn ?? null,
        modified: study.modified,
        keywords: study.tags,
        faq: study.faq,
        body(markdown) {
          // Sections pair with the parsed ones by position; an unrendered one (its FAQ is appended below) is cut from the markdown.
          const [lead, ...parts] = splitSections(markdown);
          const kept = new Set(renderedSections(study));
          if (study.sections.every((section) => kept.has(section))) return markdown;
          return [
            ...must(lead, "lead section").lines,
            ...parts.flatMap((part, n) => {
              const section = study.sections[n];
              return section !== undefined && kept.has(section) ? [`## ${part.title}`, ...part.lines] : [];
            }),
          ].join("\n");
        },
        sources: study.sources.map(sourceMarkdown),
      };
    },
  },
};

export const twinSlugs = (collection: TwinCollection) => collections[collection].slugs();

// The page's markdown for answer engines: the authored body verbatim, plus the FAQ and sources that live in front matter.
// Returns null unless the loader publishes the slug, so drafts and unpublished studies never get a twin.
export function markdownTwin(collection: TwinCollection, slug: string): string | null {
  const { source, meta } = collections[collection];
  const info = meta(slug);
  if (!info) return null;
  // meta(slug) found a published entry, so its file exists.
  const { content } = matter(resolveRepoTokens(must(contentFile(source, slug) ?? undefined, `${collection} file for ${slug}`).text));
  return [
    `# ${info.title}`,
    "",
    `> ${info.summary}`,
    "",
    `- Canonical page: ${absUrl(`/${collection}/${slug}`)}`,
    ...(info.published ? [`- Published: ${info.published}`] : []),
    `- Modified: ${info.modified}`,
    ...(info.keywords.length ? [`- Topics: ${info.keywords.join(", ")}`] : []),
    "",
    (info.body ? info.body(content) : content).trim(),
    "",
    ...(info.faq.length ? ["## Frequently asked questions", "", ...info.faq.flatMap((item) => [`### ${item.q}`, "", item.a, ""])] : []),
    ...(info.sources.length ? ["## Sources", "", ...info.sources.map((source, n) => `${n + 1}. ${source}`), ""] : []),
  ].join("\n");
}
