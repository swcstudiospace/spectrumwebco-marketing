import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { collectionFile, slugify, splitSections, toHtml, WORDS_PER_MINUTE } from "@/lib/blog";
import type { Faq } from "@/lib/content";
import { must } from "@/lib/must";
import { resolveRepoTokens } from "@/lib/repo-tokens";

export type CaseStudySection = { id: string; title: string; html: string };
// `url` is set only for a source anyone can open (a public repository file); a private path has none and is never cited.
export type CaseStudySource = { title: string; path: string; url?: string };
export type ProductCaseStudy = {
  slug: string;
  title: string;
  product: string;
  summary: string;
  problem: string;
  seoTitle: string;
  seoDescription: string;
  modified: string;
  publishedOn?: string;
  tags: string[];
  sources: CaseStudySource[];
  sections: CaseStudySection[];
  faq: Faq[];
  minutes: number;
  words: number;
};

// A parsed study carries its publish flag so callers can filter without re-reading the file.
export type CaseStudyRecord = ProductCaseStudy & { published: boolean };

const FAQ_HEADING = /^(frequently asked questions|faq)$/i;

// Ids the case study page emits itself (app/case-studies/[slug]/page.tsx): the FAQ chapter, the contents heading
// and the PDF heading. A body section must never claim one, or two elements share an id and anchors jump wrong.
const FIXED_IDS = ["faq", "case-study-toc-heading", "case-study-pdf-heading"] as const;

// The body sections every output prints. The FAQ renders once, from the frontmatter list, so a body section with an FAQ heading
// is dropped; a section without a title or text has nothing to print.
export function renderedSections(study: Pick<ProductCaseStudy, "sections">): CaseStudySection[] {
  return study.sections.filter((section) => section.title.trim() && section.html.trim() && !FAQ_HEADING.test(section.title.trim()));
}

const DIR = path.join(process.cwd(), "content", "case-studies");
const BANNED = ["[VERIFY", "TODO", "lorem", "NEEDS CONFIRMATION"];
const BANNED_IN_FRONTMATTER = ["NEEDS CONFIRMATION"];
const NON_EMPTY = "must be a non-empty string";
const DATE_RULE = "must be a YYYY-MM-DD date";
const SOURCE_RULE = "needs at least one {title, path} entry";
const HTTPS_RULE = "must be an https URL";

const invalid = (slug: string, field: string, rule: string) => new Error(`Case study "${slug}": ${field} ${rule}`);

const text = z.string({ error: NON_EMPTY }).trim().min(1, { error: NON_EMPTY });

// An unquoted YAML date parses to a Date at UTC midnight, so its ISO date is the authored day.
const isoDate = z.preprocess(
  (value) => (value instanceof Date && !Number.isNaN(value.getTime()) ? value.toISOString().slice(0, 10) : value),
  z
    .string({ error: DATE_RULE })
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: DATE_RULE })
    .refine((date) => !Number.isNaN(Date.parse(`${date}T00:00:00Z`)), { error: DATE_RULE }),
);

const frontmatterSchema = z.object({
  title: text,
  product: text,
  summary: text,
  problem: text,
  seoTitle: text.max(60, { error: "must be at most 60 characters" }),
  seoDescription: text.min(120, { error: "must be 120-160 characters" }).max(160, { error: "must be 120-160 characters" }),
  modified: isoDate,
  // Optional so a study without a recorded first-publication date still loads; the JSON-LD omits datePublished then.
  published_on: isoDate.optional(),
  tags: z.array(z.string({ error: "must be an array of strings" }).trim(), { error: "must be an array of strings" }).nullish(),
  sources: z
    .array(z.object({ title: text, path: text, url: z.string({ error: HTTPS_RULE }).trim().regex(/^https:\/\/\S+$/, { error: HTTPS_RULE }).optional() }), { error: SOURCE_RULE })
    .min(1, { error: SOURCE_RULE }),
  faq: z.array(z.object({ q: text, a: text }), { error: "must be a list of {q, a} items" }).nullish(),
  published: z.boolean({ error: "must be true or false" }),
});

// Repository URLs are written as registry tokens (lib/repo-tokens.ts); resolving them first means every output, from the
// page to the JSON-LD and PDF, reads the registry. An unknown token throws, naming itself, before the YAML is parsed.
function readFrontmatter(slug: string, source: string) {
  const resolved = resolveRepoTokens(source);
  try {
    return matter(resolved);
  } catch (error) {
    throw invalid(slug, "frontmatter", `is not valid YAML: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function assertNoBanned(slug: string, field: string, text: string, banned: readonly string[]) {
  const lower = text.toLowerCase();
  for (const word of banned) {
    if (lower.includes(word.toLowerCase())) throw invalid(slug, field, `must not contain "${word}"`);
  }
}

// Titles that slugify alike ("FAQ" and "FAQ?") would collide in the reading planner, which rejects duplicate ids; the first keeps
// its plain id so existing anchors stay stable, later ones get -2, -3. The page's fixed ids are taken from the
// start, so a section never claims "faq" (the FAQ chapter's id) even when its title slips past FAQ_HEADING.
// A title that slugifies to nothing ("???") falls back to its positional id, "section-<n>", because the planner
// rejects empty ids and id="" would render a dead "#" anchor.
function uniqueId(taken: Set<string>, title: string, position: number): string {
  const base = slugify(title) || `section-${position}`;
  let id = base;
  for (let n = 2; taken.has(id); n += 1) id = `${base}-${n}`;
  taken.add(id);
  return id;
}

function bodySections(slug: string, content: string): CaseStudySection[] {
  assertNoBanned(slug, "body", content, BANNED);
  const [, ...parts] = splitSections(content);
  if (parts.length < 2) throw invalid(slug, "body", "needs at least two H2 sections");
  const taken = new Set<string>(FIXED_IDS);
  return parts.map((part, index) => {
    const source = part.lines.join("\n");
    if (!source.trim()) throw invalid(slug, "body", `section "${part.title}" has no text`);
    return { id: uniqueId(taken, part.title, index + 1), title: part.title, html: toHtml(source) };
  });
}

export function parseProductCaseStudy(slug: string, source: string): CaseStudyRecord {
  const { data, content } = readFrontmatter(slug, source);
  assertNoBanned(slug, "frontmatter", JSON.stringify(data), BANNED_IN_FRONTMATTER);
  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success) {
    const issue = must(parsed.error.issues[0], "zod issue");
    throw invalid(slug, issue.path.join("."), issue.message);
  }
  const front = parsed.data;
  const words = content.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    title: front.title,
    product: front.product,
    summary: front.summary,
    problem: front.problem,
    seoTitle: front.seoTitle,
    seoDescription: front.seoDescription,
    modified: front.modified,
    ...(front.published_on ? { publishedOn: front.published_on } : {}),
    tags: front.tags ?? [],
    sources: front.sources,
    sections: bodySections(slug, content),
    faq: front.faq ?? [],
    minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    words,
    published: front.published,
  };
}

// Validates every .md file in dir (published and unpublished); skips files whose name starts with "_".
export function loadProductCaseStudies(dir: string): CaseStudyRecord[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md") && !file.startsWith("_"))
    .sort()
    .map((file) => parseProductCaseStudy(file.replace(/\.md$/, ""), fs.readFileSync(path.join(dir, file), "utf8")));
}

export function selectPublished(records: readonly CaseStudyRecord[]): CaseStudyRecord[] {
  return records
    .filter((record) => record.published)
    .sort((a, b) => a.product.localeCompare(b.product) || a.slug.localeCompare(b.slug));
}

export function findPublishedBySlug(records: readonly CaseStudyRecord[], slug: string): CaseStudyRecord | null {
  return records.find((record) => record.published && record.slug === slug) ?? null;
}

export function getProductCaseStudies(): ProductCaseStudy[] {
  return selectPublished(loadProductCaseStudies(DIR));
}

// Parses the one file the slug names; the published filter stays with the caller.
function readCaseStudy(dir: string, slug: string): CaseStudyRecord | null {
  const file = collectionFile(slug);
  if (!file || !fs.existsSync(path.join(dir, file))) return null;
  return parseProductCaseStudy(slug, fs.readFileSync(path.join(dir, file), "utf8"));
}

export function getProductCaseStudy(slug: string): ProductCaseStudy | null {
  const record = readCaseStudy(DIR, slug);
  return record?.published ? record : null;
}
